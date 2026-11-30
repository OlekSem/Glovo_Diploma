using GlovoBackEnd.Domain.Entities.Identity;
using GlovoBackEnd.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using System.Security.Claims;

namespace GlovoBackEnd.Services.Implementations;

public class AuthService(IHttpContextAccessor httpContextAccessor, UserManager<UserEntity> userManager) : IAuthService
{
    public Task<Guid> GetUserIdAsync()
    {
        var principal = httpContextAccessor.HttpContext?.User;
        if (principal?.Identity?.IsAuthenticated != true)
            throw new UnauthorizedAccessException("User is not authenticated.");

        // JWT "sub" is mapped to NameIdentifier by the JWT bearer handler.
        var userIdValue = principal.FindFirst(ClaimTypes.NameIdentifier)?.Value
                          ?? principal.FindFirst("sub")?.Value;

        if (!Guid.TryParse(userIdValue, out var userId))
            throw new UnauthorizedAccessException("User ID claim is missing or invalid.");

        return Task.FromResult(userId);
    }
}
