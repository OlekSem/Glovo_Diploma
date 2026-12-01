namespace GlovoBackEnd.Services.Interfaces;

public interface IAuthService
{
    Task<Guid> GetUserIdAsync();
}