using Microsoft.AspNetCore.SignalR;

namespace GlovoBackEnd.Hubs;

public class BranchOrderNotifications(IHubContext<BranchOrdersHub> hub, ILogger<BranchOrderNotifications> logger)
{
    public async Task NotifyAsync(IEnumerable<Guid> branchIds)
    {
        foreach (var branchId in branchIds.Distinct())
        {
            try
            {
                // No order data is sent over the hub; the authorized API is the source of truth.
                await hub.Clients.Group(BranchOrdersHub.GroupName(branchId)).SendAsync("OrdersChanged");
            }
            catch (Exception ex)
            {
                // The order was already committed; notification failure must not make creation appear to fail.
                logger.LogError(ex, "Could not notify branch {BranchId} about an order change", branchId);
            }
        }
    }
}
