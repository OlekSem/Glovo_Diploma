using GlovoBackEnd.Domain.Entities.Identity;
using GlovoBackEnd.Models.Dtos.Cart;

namespace GlovoBackEnd.Services.Interfaces;

public interface ICartService
{
    Task CreateCart(Guid userId, CancellationToken cancellationToken);
    
    Task<bool> AddItemToCart(AddClientCartItemDto cartItemDto, CancellationToken cancellationToken);
    
}