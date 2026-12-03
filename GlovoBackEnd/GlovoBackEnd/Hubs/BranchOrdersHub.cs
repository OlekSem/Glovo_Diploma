using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using GlovoBackEnd.Domain.Entities.Partner;
using GlovoBackEnd.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace GlovoBackEnd.Hubs;

[Authorize(Roles = PartnerRoleNames.CompanyOwner)]
public class BranchOrdersHub(IPartnerCompanyAccessService access) : Hub
{
    public static string GroupName(Guid branchId) => $"branch-orders:{branchId:D}";

    public async Task JoinBranch(Guid companyId, Guid branchId)
    {
        var user = Context.User;
        var partnerClaim = user?.FindFirstValue(ClaimTypes.NameIdentifier) ?? user?.FindFirstValue(JwtRegisteredClaimNames.Sub);
        if (!Guid.TryParse(partnerClaim, out var partnerId) ||
            await access.GetBranchAsync(companyId, branchId, partnerId) is null)
            throw new HubException("Access to this branch is denied.");

        await Groups.AddToGroupAsync(Context.ConnectionId, GroupName(branchId));
    }
}
