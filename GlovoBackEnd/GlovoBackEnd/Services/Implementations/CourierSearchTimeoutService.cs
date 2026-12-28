using GlovoBackEnd.Data;
using GlovoBackEnd.Domain.Enums;
using GlovoBackEnd.Hubs;
using Microsoft.EntityFrameworkCore;

namespace GlovoBackEnd.Services.Implementations;

public class CourierSearchTimeoutService(IServiceScopeFactory scopeFactory, ILogger<CourierSearchTimeoutService> logger) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromSeconds(15));
        do
        {
            try { await CancelExpiredOrders(stoppingToken); }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested) { break; }
            catch (Exception ex) { logger.LogError(ex, "Failed to cancel orders without a courier; will retry"); }
        } while (await timer.WaitForNextTickAsync(stoppingToken));
    }

    private async Task CancelExpiredOrders(CancellationToken ct)
    {
        using var scope = scopeFactory.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var notifications = scope.ServiceProvider.GetRequiredService<BranchOrderNotifications>();
        var cutoff = DateTime.UtcNow.AddMinutes(-30);
        var candidates = await db.Orders.AsNoTracking()
            .Where(o => !o.IsDeleted && o.CourierId == null && o.PaidAt != null && o.PaidAt <= cutoff &&
                (o.Status == OrderStatus.Paid || o.Status == OrderStatus.Preparing || o.Status == OrderStatus.ReadyForPickup))
            .OrderBy(o => o.PaidAt).Select(o => o.Id).Take(100).ToListAsync(ct);
        foreach (var id in candidates)
        {
            // Recheck the deadline and courier under the same atomic update as the status change.
            var updated = await db.Orders.Where(o => o.Id == id && !o.IsDeleted && o.CourierId == null && o.PaidAt <= cutoff &&
                    (o.Status == OrderStatus.Paid || o.Status == OrderStatus.Preparing || o.Status == OrderStatus.ReadyForPickup))
                .ExecuteUpdateAsync(setters => setters.SetProperty(o => o.Status, OrderStatus.Cancelled)
                    .SetProperty(o => o.CancellationReason, "Кур’єра не знайдено протягом 30 хвилин."), ct);
            if (updated > 0)
            {
                var branches = await db.BranchOrders.Where(x => x.OrderId == id).Select(x => x.BranchId).ToListAsync(ct);
                await notifications.NotifyAsync(branches);
            }
        }
    }
}
