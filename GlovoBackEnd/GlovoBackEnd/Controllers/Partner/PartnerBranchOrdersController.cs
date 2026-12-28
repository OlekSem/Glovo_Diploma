using System.ComponentModel.DataAnnotations;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using GlovoBackEnd.Data;
using GlovoBackEnd.Domain.Entities.Partner;
using GlovoBackEnd.Hubs;
using GlovoBackEnd.Services.Interfaces;
using GlovoBackEnd.Services.Implementations;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace GlovoBackEnd.Controllers.Partner;

[ApiController]
[Authorize(Roles = PartnerRoleNames.CompanyOwner)]
[Route("api/partner/companies/{companyId:guid}/branches/{branchId:guid}/orders")]
public class PartnerBranchOrdersController(AppDbContext db, IPartnerCompanyAccessService access, BranchOrderNotifications notifications) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetOrders(Guid companyId, Guid branchId, CancellationToken cancellationToken)
    {
        if (!TryPartner(out var partnerId)) return Unauthorized();
        if (await access.GetBranchAsync(companyId, branchId, partnerId) is null) return NotFound();

        var orders = await db.BranchOrders.AsNoTracking()
            .Where(x => x.BranchId == branchId && !x.Order.IsDeleted && x.Order.PaidAt != null)
            .OrderByDescending(x => x.Order.DateCreated)
            .Select(x => new
            {
                id = x.OrderId, dateCreated = x.Order.DateCreated, paidAt = x.Order.PaidAt,
                status = x.Order.Status, courierAssigned = x.Order.CourierId != null,
                preparingAt = x.PreparingAt, readyAt = x.ReadyAt,
                cancellationReason = x.Order.CancellationReason,
                items = x.Order.ClientOrderItems!.Where(i => !i.IsDeleted && i.BranchProduct.BranchId == branchId)
                    .Select(i => new { id = i.Id, name = i.ProductName, quantity = i.Quantity }).ToList()
            }).ToListAsync(cancellationToken);
        return Ok(orders);
    }

    [HttpPut("{orderId:guid}/preparing")]
    public Task<IActionResult> MarkPreparing(Guid companyId, Guid branchId, Guid orderId, CancellationToken cancellationToken)
        => Transition(companyId, branchId, orderId, "preparing", null, cancellationToken);

    [HttpPut("{orderId:guid}/ready")]
    public Task<IActionResult> MarkReady(Guid companyId, Guid branchId, Guid orderId, CancellationToken cancellationToken)
        => Transition(companyId, branchId, orderId, "ready", null, cancellationToken);

    [HttpPut("{orderId:guid}/picked-up")]
    public Task<IActionResult> MarkPickedUp(Guid companyId, Guid branchId, Guid orderId, CancellationToken cancellationToken)
        => Transition(companyId, branchId, orderId, "picked-up", null, cancellationToken);

    public sealed record CancelOrderRequest([Required, StringLength(500, MinimumLength = 1)] string Reason);

    [HttpPost("{orderId:guid}/cancel")]
    public Task<IActionResult> Cancel(Guid companyId, Guid branchId, Guid orderId, [FromBody] CancelOrderRequest request, CancellationToken cancellationToken)
        => Transition(companyId, branchId, orderId, "cancel", request.Reason, cancellationToken);

    private async Task<IActionResult> Transition(Guid companyId, Guid branchId, Guid orderId, string action, string? reason, CancellationToken ct)
    {
        if (!TryPartner(out var partnerId)) return Unauthorized();
        if (await access.GetBranchAsync(companyId, branchId, partnerId) is null) return NotFound();
        if (action == "cancel" && string.IsNullOrWhiteSpace(reason)) return BadRequest(new { message = "Вкажіть причину скасування." });

        // Lock the order so a courier claim, automatic cancellation and partner actions cannot overwrite one another.
        await using var transaction = await db.Database.BeginTransactionAsync(ct);
        var order = await db.Orders.FromSqlInterpolated($"SELECT * FROM \"Orders\" WHERE \"Id\" = {orderId} FOR UPDATE")
            .SingleOrDefaultAsync(ct);
        var branchOrder = await db.BranchOrders.SingleOrDefaultAsync(x => x.OrderId == orderId && x.BranchId == branchId, ct);
        if (order is null || order.IsDeleted || order.PaidAt is null || branchOrder is null) return NotFound();
        if (!PartnerOrderTransitions.Apply(order, branchOrder, action, reason, DateTime.UtcNow))
            return Conflict(new { message = "Дія недоступна для поточного стану замовлення." });
        await db.SaveChangesAsync(ct);
        await transaction.CommitAsync(ct);
        await notifications.NotifyAsync([branchId]);
        return NoContent();
    }

    private bool TryPartner(out Guid partnerId) => Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub), out partnerId);
}
