using GlovoBackEnd.Data;
using GlovoBackEnd.Domain.Entities.Identity;
using GlovoBackEnd.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GlovoBackEnd.Controllers.Courier;

[ApiController]
[Route("api/courier/orders")]
[Authorize(Roles = "Courier")] // Restrict to couriers
public class CourierOrdersController(AppDbContext dbContext, UserManager<UserEntity> userManager) : ControllerBase
{
    [HttpGet("available")]
    public async Task<IActionResult> GetAvailableOrders()
    {
        var userIdString = userManager.GetUserId(User);
        if (!Guid.TryParse(userIdString, out var courierId))
        {
            return Unauthorized();
        }

        var orders = await dbContext.Orders
            .AsNoTracking()
            .Where(o => o.CourierId == null 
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

        var hasActiveOrder = await dbContext.Orders
            .AnyAsync(o => o.CourierId == courierId 
                        && (o.Status == OrderStatus.CourierAssigned || o.Status == OrderStatus.InDelivery));

        if (hasActiveOrder)
        {
            return BadRequest("You already have an active delivery.");
        }

        var updatedRows = await dbContext.Orders
            .Where(o => o.Id == orderId 
                     && o.CourierId == null 
                     && o.UserId != courierId
                     && (o.Status == OrderStatus.Paid || o.Status == OrderStatus.Preparing || o.Status == OrderStatus.ReadyForPickup))
            .ExecuteUpdateAsync(setters => setters
                .SetProperty(o => o.CourierId, courierId)
                .SetProperty(o => o.Status, OrderStatus.CourierAssigned));

        if (updatedRows == 0)
        {
            return Conflict("Order is no longer available or has already been taken.");
        }

        return Ok(new { Message = "Order assigned successfully." });
    }
}