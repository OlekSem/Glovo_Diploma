using GlovoBackEnd.Models.Address;
using GlovoBackEnd.Models.Dtos.Company;
using GlovoBackEnd.Models.Dtos.Order;

namespace GlovoBackEnd.Services.Interfaces;

public interface IClientService
{
    Task<IReadOnlyList<ClientCompanyResponseDto>> GetAll(ClientAddressDto clientAddressDto);
    Task<IReadOnlyList<ClientProductResponseDto>> GetProductsByBranchesId(List<Guid> branchIds);
    Task CreateOrder(List<Guid> ids, CancellationToken cancellationToken);
    
    Task<IReadOnlyList<ClientOrderDto>> GetMyOrders(CancellationToken cancellationToken);
    
    
}