using GlovoBackEnd.Domain.Enums;

namespace GlovoBackEnd.Models.Dtos.Order;


public sealed record ClientOrderDto(
    Guid Id, DateTime CreatedAt, OrderStatus Status, decimal? TotalPrice,
    Guid? BranchId, List<OrderItemDto> Items, string? CancellationReason
    );
    
public sealed record OrderItemDto(Guid Id, string Name, decimal UnitPrice, int Quantity);
