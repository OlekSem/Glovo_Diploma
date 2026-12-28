using GlovoBackEnd.Domain.Entities.Partner;
using GlovoBackEnd.Models.Address;
using GlovoBackEnd.Models.Dtos.Cart;
using GlovoBackEnd.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GlovoBackEnd.Controllers.Client;
[ApiController]
[Authorize(Roles = "Client")]
[Route("api/client/companies")]
public class ClientCompaniesController(IClientService clientService,  ICartService cartService) : ControllerBase
{
    
    [HttpGet]
    public async Task<IActionResult> GetAllCompanies([FromQuery]ClientAddressDto clientAddressDto)
        => Ok(await clientService.GetAll(clientAddressDto));
    [HttpGet("menu")]
    public async Task<IActionResult> GetMenu([FromQuery] List<Guid> branchIds)
        =>  Ok(await clientService.GetProductsByBranchesId(branchIds));

    [HttpGet("cart")]
    public async Task<IActionResult> GetCart(CancellationToken cancellationToken)
        => Ok(await cartService.GetCart(cancellationToken));

    [HttpPost("add-to-cart")]
    public async Task<IActionResult> AddItemToCart([FromBody] AddClientCartItemDto cartItemDto, CancellationToken cancellationToken)
    {
        var item = await cartService.AddItemToCart(cartItemDto, cancellationToken);
        if (item == null)
            return BadRequest(new { message = "Товар філії не знайдено або він зараз недоступний." });
        return Ok(item);
    }

    [HttpPatch("cart/{cartItemId:guid}")]
    public async Task<IActionResult> UpdateCartItemQuantity(
        Guid cartItemId,
        [FromBody] UpdateClientCartItemQuantityDto dto,
        CancellationToken cancellationToken)
    {
        var updated = await cartService.UpdateItemQuantity(cartItemId, dto.Quantity, cancellationToken);
        if (updated == null)
            return NotFound(new { message = "Позицію в кошику не знайдено." });
        return Ok(updated);
    }

    [HttpDelete("cart/{cartItemId:guid}")]
    public async Task<IActionResult> RemoveCartItem(Guid cartItemId, CancellationToken cancellationToken)
    {
        if (!await cartService.RemoveItemFromCart(cartItemId, cancellationToken))
            return NotFound(new { message = "Позицію в кошику не знайдено." });
        return Ok(new { message = "Позицію видалено з кошика." });
    }

    [HttpDelete("cart")]
    public async Task<IActionResult> ClearCart(CancellationToken cancellationToken)
    {
        await cartService.ClearCart(cancellationToken);
        return Ok(new { message = "Кошик очищено." });
    }

    [HttpPost("order")]
    public async Task<IActionResult> Order([FromQuery] List<Guid> ids, CancellationToken cancellationToken)
    {
        try
        {
            await clientService.CreateOrder(ids, cancellationToken);
            return Ok(new { message = "Замовлення успішно створено." });
        }
        catch (InvalidOperationException ex) when (ex.Message == "Only one branch is allowed")
        {
            return BadRequest(new
            {
                code = "MULTIPLE_BRANCHES",
                message = "Одне замовлення можна оформити лише з одного закладу (філії). Оберіть товари з одного закладу."
            });
        }
        catch (InvalidOperationException ex) when (ex.Message is "No cart items found" or "No cart items selected")
        {
            return BadRequest(new
            {
                code = "EMPTY_ORDER",
                message = "Оберіть хоча б один товар із кошика для оформлення замовлення."
            });
        }
        catch (InvalidOperationException ex) when (ex.Message == "Cart item unavailable")
        {
            return BadRequest(new { code = "ITEM_UNAVAILABLE", message = "Один або кілька обраних товарів більше недоступні. Оновіть кошик." });
        }
    }
    [HttpGet("orders-list")]
    public async Task<IActionResult> GetMyOrders(CancellationToken cancellationToken)
        => Ok(await clientService.GetMyOrders(cancellationToken));

    [HttpPost("orders/{orderId:guid}/pay")]
    public async Task<IActionResult> MarkOrderPaid(Guid orderId, CancellationToken cancellationToken)
        => await clientService.MarkOrderPaid(orderId, cancellationToken) switch
        {
            MarkOrderPaidResult.Paid => Ok(new { message = "Оплату замовлення підтверджено." }),
            MarkOrderPaidResult.NotFound => NotFound(new { message = "Замовлення не знайдено." }),
            _ => Conflict(new { message = "Замовлення не очікує оплати." })
        };
}
