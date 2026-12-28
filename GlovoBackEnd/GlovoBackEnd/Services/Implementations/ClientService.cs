using GlovoBackEnd.Data;
using GlovoBackEnd.Domain.Entities.Company;
using GlovoBackEnd.Domain.Enums;
using GlovoBackEnd.Mappers;
using GlovoBackEnd.Hubs;
using GlovoBackEnd.Models.Address;
using GlovoBackEnd.Models.Dtos.Client;
using GlovoBackEnd.Models.Dtos.Company;
using GlovoBackEnd.Models.Dtos.Order;
using GlovoBackEnd.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace GlovoBackEnd.Services.Implementations;

public class ClientService(AppDbContext dbContext, IAuthService authService, BranchOrderNotifications notifications) : IClientService
{
    public async Task<IReadOnlyList<ClientCompanyResponseDto>> GetAll(ClientAddressDto clientAddressDto)
    {
        var companies = await dbContext.Companies
            .Include(c => c.Branches)
            .Where(x => 
                x.Branches.Any(y =>
                y.Region == clientAddressDto.Region
                && y.Locality == clientAddressDto.Locality))
            .Select(x =>
                CompanyMapper.ToClientCompanyResponseDto(x,
                x.Branches.Where(y =>
                    y.Region == clientAddressDto.Region && y.Locality == clientAddressDto.Locality)))
            .ToListAsync();
        return companies;
        
    }

    public async Task<IReadOnlyList<ClientProductResponseDto>>
        GetProductsByBranchesId(List<Guid> branchIds)
    {
        var branchProducts = await dbContext.BranchProducts
            .Where(x => branchIds.Contains(x.BranchId) && x.IsAvailable && !x.IsDeleted)
            .Include(x => x.Product)
            .ToListAsync();

        return branchProducts
            .GroupBy(x => x.ProductId)
            .Select(g => g.ToClientProductResponseDto())
            .ToList();
    }

    public async Task CreateOrder(List<Guid> ids, CancellationToken cancellationToken)
    {
        if (ids == null || ids.Count == 0)
            throw new InvalidOperationException("No cart items selected");

        var userId = await authService.GetUserIdAsync();
        // Two simultaneous checkout requests must not consume the same cart items twice.
        await using var transaction = await dbContext.Database.BeginTransactionAsync(cancellationToken);
        var cart = await dbContext.Carts
            .FromSqlInterpolated($"SELECT * FROM \"Carts\" WHERE \"UserId\" = {userId} FOR UPDATE")
            .AsNoTracking().SingleOrDefaultAsync(cancellationToken);
        if (cart is null) throw new InvalidOperationException("No cart items found");
        var cartItems = await dbContext.CartItems
            .Where(x => x.CartId == cart.Id && !x.IsDeleted && ids.Contains(x.Id))
            .Include(x => x.BranchProduct)
            .ThenInclude(bp => bp.Product)
            .ToListAsync(cancellationToken);

        if (cartItems.Count != ids.Distinct().Count()) throw new InvalidOperationException("No cart items found");
        if (cartItems.Any(x => x.BranchProduct.IsDeleted || !x.BranchProduct.IsAvailable || x.BranchProduct.Product.IsDeleted))
            throw new InvalidOperationException("Cart item unavailable");
        if (cartItems.Select(x => x.BranchProduct.BranchId).Distinct().Count() > 1)
            throw new InvalidOperationException("Only one branch is allowed");

        var order = new ClientOrderEntity
        {
            UserId = userId,
            DateCreated = DateTime.UtcNow,
            ClientOrderItems = cartItems.Select(x => new ClientOrderItemEntity
            {
                BranchProductId = x.BranchProductId,
                ProductName = x.BranchProduct.Product.Name,
                UnitPrice = x.BranchProduct.Product.Price,
                Quantity = x.Quantity
            }).ToList(),
            Status = OrderStatus.AwaitingPayment,
            BranchId = cartItems.Select(x => x.BranchProduct.BranchId).FirstOrDefault()
        };
        order.TotalPrice = order.ClientOrderItems.Sum(i => i.UnitPrice * i.Quantity);

        dbContext.Orders.Add(order);
        var branchIds = cartItems.Select(x => x.BranchProduct.BranchId).Distinct().ToArray();
        foreach (var branchId in branchIds)
            dbContext.BranchOrders.Add(new BranchOrderEntity { Order = order, BranchId = branchId, CourierConfirmed = true });

        foreach (var cartItem in cartItems)
            cartItem.IsDeleted = true;

        await dbContext.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        await notifications.NotifyAsync(branchIds);
        




    }

    public async Task<MarkOrderPaidResult> MarkOrderPaid(Guid orderId, CancellationToken cancellationToken)
    {
        var userId = await authService.GetUserIdAsync();
        var orders = dbContext.Orders.Where(x => x.Id == orderId && x.UserId == userId && !x.IsDeleted);
        var now = DateTime.UtcNow;
        var updated = await orders.Where(x => x.Status == OrderStatus.AwaitingPayment)
            .ExecuteUpdateAsync(setters => setters.SetProperty(x => x.Status, OrderStatus.Paid).SetProperty(x => x.PaidAt, now), cancellationToken);
        if (updated > 0)
        {
            var branches = await dbContext.BranchOrders.Where(x => x.OrderId == orderId).Select(x => x.BranchId).ToListAsync(cancellationToken);
            await notifications.NotifyAsync(branches);
            return MarkOrderPaidResult.Paid;
        }

        var status = await orders.Select(x => (OrderStatus?)x.Status).SingleOrDefaultAsync(cancellationToken);
        return status switch
        {
            null => MarkOrderPaidResult.NotFound,
            OrderStatus.Paid => MarkOrderPaidResult.Paid,
            _ => MarkOrderPaidResult.InvalidStatus
        };
    }

    public async Task<IReadOnlyList<ClientOrderDto>> GetMyOrders(CancellationToken cancellationToken)
    {
        var userId = await authService.GetUserIdAsync();
        if(userId == null) throw new InvalidOperationException("No auth user");
        var orders = await dbContext.Orders
            .AsNoTracking()
            .Where(x=>!x.IsDeleted && userId == x.UserId)
            .Include(x=>x.ClientOrderItems)
            .ToListAsync(cancellationToken);
        
        return orders.Select(x=>x.ToClientOrderDto()).ToList();
        
    }
}
