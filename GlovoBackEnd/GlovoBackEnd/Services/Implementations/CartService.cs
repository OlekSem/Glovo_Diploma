using GlovoBackEnd.Data;
using GlovoBackEnd.Domain.Entities.Company;
using GlovoBackEnd.Mappers;
using GlovoBackEnd.Models.Dtos.Cart;
using GlovoBackEnd.Services.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace GlovoBackEnd.Services.Implementations;

public class CartService(AppDbContext dbContext, IAuthService authService) : ICartService
{
    public async Task CreateCart(Guid userId, CancellationToken cancellationToken)
    {
        var exists = await dbContext.Carts.AnyAsync(c => c.UserId == userId, cancellationToken);
        if (exists) return;
        var cart = new ClientCartEntity { UserId = userId };
        await dbContext.Carts.AddAsync(cart, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    public async Task<ClientCartResponseDto> GetCart(CancellationToken cancellationToken)
    {
        var cart = await GetOrCreateCurrentUserCartAsync(cancellationToken);
        var items = await dbContext.CartItems
            .Where(x => x.CartId == cart.Id && !x.IsDeleted && !x.BranchProduct.IsDeleted)
            .Include(x => x.BranchProduct)
                .ThenInclude(bp => bp.Product)
            .Include(x => x.BranchProduct)
                .ThenInclude(bp => bp.Branch)
                    .ThenInclude(b => b.Company)
            .OrderBy(x => x.DateCreated)
            .ToListAsync(cancellationToken);

        return new ClientCartResponseDto(
            cart.Id,
            items.Select(x => x.ToClientCartItemResponseDto()).ToList());
    }

    public async Task<ClientCartItemResponseDto?> AddItemToCart(AddClientCartItemDto addCartItemDto, CancellationToken cancellationToken)
    {
        var cart = await GetOrCreateCurrentUserCartAsync(cancellationToken);

        var branchProduct = await dbContext.BranchProducts
            .Include(bp => bp.Product)
            .Include(bp => bp.Branch)
                .ThenInclude(b => b.Company)
            .FirstOrDefaultAsync(
                x => x.Id == addCartItemDto.BranchProductId && !x.IsDeleted && x.IsAvailable,
                cancellationToken);

        if (branchProduct == null) return null;

        var existing = await dbContext.CartItems
            .FirstOrDefaultAsync(
                x => x.CartId == cart.Id && x.BranchProductId == addCartItemDto.BranchProductId && !x.IsDeleted,
                cancellationToken);

        if (existing != null)
        {
            existing.Quantity += addCartItemDto.Quantity;
            existing.BranchProduct = branchProduct;
            await dbContext.SaveChangesAsync(cancellationToken);
            return existing.ToClientCartItemResponseDto();
        }

        var entity = addCartItemDto.ToClientCartItemEntity();
        entity.CartId = cart.Id;
        entity.BranchProduct = branchProduct;
        await dbContext.CartItems.AddAsync(entity, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
        return entity.ToClientCartItemResponseDto();
    }

    public async Task<ClientCartItemResponseDto?> UpdateItemQuantity(Guid cartItemId, int quantity, CancellationToken cancellationToken)
    {
        var cart = await GetOrCreateCurrentUserCartAsync(cancellationToken);
        var item = await dbContext.CartItems
            .Include(x => x.BranchProduct)
                .ThenInclude(bp => bp.Product)
            .Include(x => x.BranchProduct)
                .ThenInclude(bp => bp.Branch)
                    .ThenInclude(b => b.Company)
            .FirstOrDefaultAsync(
                x => x.Id == cartItemId && x.CartId == cart.Id && !x.IsDeleted,
                cancellationToken);

        if (item == null) return null;

        item.Quantity = quantity;
        await dbContext.SaveChangesAsync(cancellationToken);
        return item.ToClientCartItemResponseDto();
    }

    public async Task<bool> RemoveItemFromCart(Guid cartItemId, CancellationToken cancellationToken)
    {
        var cart = await GetOrCreateCurrentUserCartAsync(cancellationToken);
        var item = await dbContext.CartItems
            .FirstOrDefaultAsync(
                x => x.Id == cartItemId && x.CartId == cart.Id && !x.IsDeleted,
                cancellationToken);

        if (item == null) return false;

        item.IsDeleted = true;
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }

    public async Task ClearCart(CancellationToken cancellationToken)
    {
        var cart = await GetOrCreateCurrentUserCartAsync(cancellationToken);
        var items = await dbContext.CartItems
            .Where(x => x.CartId == cart.Id && !x.IsDeleted)
            .ToListAsync(cancellationToken);

        if (items.Count == 0) return;

        foreach (var item in items)
            item.IsDeleted = true;

        await dbContext.SaveChangesAsync(cancellationToken);
    }

    private async Task<ClientCartEntity> GetOrCreateCurrentUserCartAsync(CancellationToken cancellationToken)
    {
        var userId = await authService.GetUserIdAsync();
        if (userId == Guid.Empty) throw new UnauthorizedAccessException("Not signed in");

        var cart = await dbContext.Carts.FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);
        if (cart != null) return cart;

        cart = new ClientCartEntity { UserId = userId };
        await dbContext.Carts.AddAsync(cart, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
        return cart;
    }
}