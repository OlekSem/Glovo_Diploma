using GlovoBackEnd.Data;
using GlovoBackEnd.Domain.Entities.Identity;
using GlovoBackEnd.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using GlovoBackEnd.Hubs;

namespace GlovoBackEnd.Controllers.Courier;

[ApiController]
[Route("api/courier/orders")]
[Authorize(Roles = "Courier")] // Restrict to couriers
public class CourierOrdersController(AppDbContext dbContext, UserManager<UserEntity> userManager, BranchOrderNotifications notifications) : ControllerBase
{
    [HttpGet("available")]
    public async Task<IActionResult> GetAvailableOrders()
    {
        var userIdString = userManager.GetUserId(User);
        if (!Guid.TryParse(userIdString, out var courierId))
        {
            return Unauthorized();
        }

        var cutoff = DateTime.UtcNow.AddMinutes(-30);
        var orders = await dbContext.Orders
            .AsNoTracking()
            .Where(o => !o.IsDeleted && o.CourierId == null && o.PaidAt > cutoff
                     && o.UserId != courierId // Prevent taking own order
                     && (o.Status == OrderStatus.Paid || o.Status == OrderStatus.Preparing || o.Status == OrderStatus.ReadyForPickup))
            .Select(o => new
            {
                o.Id,
                o.UserId,
                o.TotalPrice,
                o.Status,
                Items = o.ClientOrderItems!.Select(item => new
                {
                    item.Id,
                    item.BranchProductId,
                    item.ProductName,
                    item.UnitPrice,
                    item.Quantity
                }).ToList()
            })
            .ToListAsync();

        return Ok(orders);
    }

    [HttpPost("{orderId:guid}/take")]
    public async Task<IActionResult> TakeOrder(Guid orderId)
    {
        var courierIdString = userManager.GetUserId(User);
        if (!Guid.TryParse(courierIdString, out var courierId))
        {
            return Unauthorized();
        }

        // Serialize claims for this courier, including requests handled by different API instances.
        await using var transaction = await dbContext.Database.BeginTransactionAsync();
        var courier = await dbContext.Users
            .FromSqlInterpolated($"SELECT * FROM \"AspNetUsers\" WHERE \"Id\" = {courierId} FOR UPDATE")
            .AsNoTracking().SingleOrDefaultAsync();
        if (courier is null) return Unauthorized();

        var hasActiveOrder = await dbContext.Orders
            .AnyAsync(o => o.CourierId == courierId 
                        && (o.Status == OrderStatus.CourierAssigned || o.Status == OrderStatus.InDelivery));

        if (hasActiveOrder)
        {
            return BadRequest("You already have an active delivery.");
        }

        var cutoff = DateTime.UtcNow.AddMinutes(-30);
        var updatedRows = await dbContext.Orders
            .Where(o => o.Id == orderId 
                     && !o.IsDeleted && o.CourierId == null && o.PaidAt > cutoff
                     && o.UserId != courierId
                     && (o.Status == OrderStatus.Paid || o.Status == OrderStatus.Preparing || o.Status == OrderStatus.ReadyForPickup))
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(o => o.CourierId, courierId)
                .SetProperty(o => o.Status, OrderStatus.CourierAssigned));

        if (updatedRows == 0)
        {
            return Conflict("Order is no longer available or has already been taken.");
        }

        await transaction.CommitAsync();
        var branches = await dbContext.BranchOrders.Where(x => x.OrderId == orderId).Select(x => x.BranchId).ToListAsync();
        await notifications.NotifyAsync(branches);
        return Ok(new { Message = "Order assigned successfully." });
    }
}
