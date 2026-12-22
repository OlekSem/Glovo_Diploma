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

    [HttpPost("add-to-cart")]
    public async Task<IActionResult> AddItemToCart(AddClientCartItemDto cartItemDto, CancellationToken cancellationToken)
    {
        if (!await cartService.AddItemToCart(cartItemDto, cancellationToken))
            return BadRequest(new { message = "Товар філії не знайдено. Використайте branchProductId з меню." });
        return Ok("Item has been added");
    }

    [HttpPost("order")]
    public async Task<IActionResult> Order([FromQuery] List<Guid> ids, CancellationToken cancellationToken)
    {
        await clientService.CreateOrder(ids, cancellationToken);
        return Ok("Order has been created");
    }
}