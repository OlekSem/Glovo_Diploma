using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using GlovoBackEnd.Data;
using GlovoBackEnd.Hubs;
using GlovoBackEnd.Domain.Entities.Partner;
using GlovoBackEnd.Services.Interfaces;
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
            .Where(x => x.BranchId == branchId && !x.Order.IsDeleted)
            .OrderByDescending(x => x.Order.DateCreated)
            .Select(x => new
            {
                id = x.OrderId,
                dateCreated = x.Order.DateCreated,
                readyAt = x.ReadyAt,
                items = x.Order.ClientOrderItems!.Where(i => !i.IsDeleted && i.BranchProduct.BranchId == branchId)
                    .Select(i => new { id = i.Id, name = i.ProductName, quantity = i.Quantity }).ToList()
            }).ToListAsync(cancellationToken);
        return Ok(orders);
    }

    [HttpPut("{orderId:guid}/ready")]
    public async Task<IActionResult> MarkReady(Guid companyId, Guid branchId, Guid orderId, CancellationToken cancellationToken)
    {
        if (!TryPartner(out var partnerId)) return Unauthorized();
        if (await access.GetBranchAsync(companyId, branchId, partnerId) is null) return NotFound();
        var order = await db.BranchOrders.SingleOrDefaultAsync(x => x.OrderId == orderId && x.BranchId == branchId && !x.Order.IsDeleted, cancellationToken);
        if (order is null) return NotFound();
        if (order.ReadyAt is null)
        {
            order.ReadyAt = DateTime.UtcNow;
            await db.SaveChangesAsync(cancellationToken);
            await notifications.NotifyAsync([branchId]);
        }
        return NoContent();
    }

    private bool TryPartner(out Guid partnerId) => Guid.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier) ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub), out partnerId);
}
