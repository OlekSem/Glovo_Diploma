using GlovoBackEnd.Domain.Entities.Company;
using GlovoBackEnd.Domain.Enums;

namespace GlovoBackEnd.Services.Implementations;

public static class PartnerOrderTransitions
{
    public static bool Apply(ClientOrderEntity order, BranchOrderEntity branchOrder, string action, string? reason, DateTime now)
    {
        if (order.IsDeleted || order.PaidAt is null || order.Status is not (OrderStatus.Paid or OrderStatus.Preparing or OrderStatus.ReadyForPickup or OrderStatus.CourierAssigned))
            return false;

        switch (action)
        {
            case "preparing" when branchOrder.PreparingAt is null && branchOrder.ReadyAt is null:
                branchOrder.PreparingAt = now;
                if (order.CourierId is null) order.Status = OrderStatus.Preparing;
                return true;
            case "ready" when branchOrder.PreparingAt is not null && branchOrder.ReadyAt is null:
                branchOrder.ReadyAt = now;
                if (order.CourierId is null) order.Status = OrderStatus.ReadyForPickup;
                return true;
            case "picked-up" when branchOrder.ReadyAt is not null && order.CourierId is not null:
                order.Status = OrderStatus.InDelivery;
                return true;
            case "cancel" when !string.IsNullOrWhiteSpace(reason) && reason.Trim().Length <= 500:
                order.Status = OrderStatus.Cancelled;
                order.CancellationReason = reason.Trim();
                return true;
            default:
                return false;
        }
    }
}
