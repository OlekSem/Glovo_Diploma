using GlovoBackEnd.Data;
using GlovoBackEnd.Domain.Entities.Company;
using GlovoBackEnd.Domain.Entities.Identity;
using GlovoBackEnd.Mappers;
using GlovoBackEnd.Models.Dtos.Cart;
using GlovoBackEnd.Services.Interfaces;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace GlovoBackEnd.Services.Implementations;

public class CartService(AppDbContext dbContext, IAuthService authService, UserManager<UserEntity> userManager) : ICartService
{
    public async Task CreateCart(Guid userId, CancellationToken cancellationToken)
    {
        var exists = await dbContext.Carts.AnyAsync(c => c.UserId == userId, cancellationToken);
        if (exists) return;
        var cart = new ClientCartEntity(){UserId =  userId};
        await dbContext.Carts.AddAsync(cart, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
    }

    
    public async Task<bool> AddItemToCart(AddClientCartItemDto addCartItemDto, CancellationToken cancellationToken)
    {
        var userId = await authService.GetUserIdAsync();
        if (userId == Guid.Empty) throw new Exception("Not signed in");
        var cart = await dbContext.Carts.FirstOrDefaultAsync(c => c.UserId == userId, cancellationToken);
        if (cart == null) throw new NullReferenceException("Cart not found");
        
        var productExists = await dbContext.BranchProducts.AnyAsync(
            x => x.Id == addCartItemDto.BranchProductId && !x.IsDeleted, cancellationToken);
        if (!productExists) return false;

        var entity = addCartItemDto.ToClientCartItemEntity();
        entity.CartId = cart.Id;
        await dbContext.CartItems.AddAsync(entity,  cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }
}