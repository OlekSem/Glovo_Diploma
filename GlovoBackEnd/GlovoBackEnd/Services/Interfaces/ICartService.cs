using GlovoBackEnd.Models.Dtos.Cart;

namespace GlovoBackEnd.Services.Interfaces;

public interface ICartService
{
    Task CreateCart(Guid userId, CancellationToken cancellationToken);

    Task<ClientCartResponseDto> GetCart(CancellationToken cancellationToken);

    Task<ClientCartItemResponseDto?> AddItemToCart(AddClientCartItemDto cartItemDto, CancellationToken cancellationToken);

    Task<ClientCartItemResponseDto?> UpdateItemQuantity(Guid cartItemId, int quantity, CancellationToken cancellationToken);

    Task<bool> RemoveItemFromCart(Guid cartItemId, CancellationToken cancellationToken);

    Task ClearCart(CancellationToken cancellationToken);
}