using GlovoBackEnd.Domain.Entities.Company;
using GlovoBackEnd.Models.Dtos.Cart;
using GlovoBackEnd.Models.Dtos.Company;
using GlovoBackEnd.Models.Dtos.Order;

namespace GlovoBackEnd.Mappers;

public static class CompanyMapper
{
    public static ClientCompanyResponseDto ToClientCompanyResponseDto(
        this CompanyEntity company,
        IEnumerable<CompanyBranchEntity> branches) =>
        new(company.Id, company.Name, company.Description,
            company.Category, company.Subcategory, company.IconUrl,
            company.BannerUrl, company.Branches.Count,
            branches.Select(b => b.ToClientCompanyBranchResponseDto()).ToList());

    public static ClientCompanyBranchResponseDto ToClientCompanyBranchResponseDto(
        this CompanyBranchEntity companyBranch) =>
        new(companyBranch.Id, companyBranch.CompanyId,
            companyBranch.Phone, companyBranch.Email,
            companyBranch.Locality, companyBranch.Region,
            companyBranch.Address);

    // Базовий мапінг: один товар + список філій
    public static ClientProductResponseDto ToClientProductResponseDto(
        this CompanyProductEntity product, List<ClientBranchProductDto> branchProducts)
        => new(
            product.Id,
            product.CompanyId,
            product.CategoryId,
            product.Name,
            product.Description,
            product.Price,
            product.ImageUrl,
            product.Calories,
            product.WeightOrVolume,
            product.WeightType,
            branchProducts.Select(x => x.BranchId).ToList(),
            branchProducts);

    // Група по ProductId (для GetProductsByBranchesId)
    public static ClientProductResponseDto ToClientProductResponseDto(
        this IGrouping<Guid, BranchProductEntity> group)
        => group.First().Product
            .ToClientProductResponseDto(group.Select(x => new ClientBranchProductDto(x.BranchId, x.Id)).ToList());

    // Один BranchProductEntity
    public static ClientProductResponseDto ToClientProductResponseDto(
        this BranchProductEntity branchProduct)
        => branchProduct.Product
            .ToClientProductResponseDto([new ClientBranchProductDto(branchProduct.BranchId, branchProduct.Id)]);

    // Кошик
    public static ClientCartItemResponseDto ToClientCartItemResponseDto(this ClientCartItemEntity cartItem)
        => new(
            cartItem.Id,
            cartItem.BranchProductId,
            cartItem.BranchProduct.BranchId,
            cartItem.BranchProduct.Branch?.CompanyId ?? cartItem.BranchProduct.Product.CompanyId,
            cartItem.BranchProduct.Branch?.Company?.Name ?? string.Empty,
            cartItem.BranchProduct.Branch?.Company?.IconUrl,
            cartItem.BranchProduct.Branch?.Address ?? string.Empty,
            cartItem.BranchProduct.ToClientProductResponseDto(),
            cartItem.Quantity);

    public static ClientCartItemEntity ToClientCartItemEntity(this AddClientCartItemDto addClientCartItemDto)
    {
        var clientCartItemEntity = new ClientCartItemEntity();
        clientCartItemEntity.BranchProductId = addClientCartItemDto.BranchProductId;
        clientCartItemEntity.Quantity = addClientCartItemDto.Quantity;
        return clientCartItemEntity;
    }

    public static OrderItemDto ToClientOrderItemDto(this ClientOrderItemEntity orderItemEntity)
        => new (orderItemEntity.Id, orderItemEntity.ProductName, orderItemEntity.UnitPrice, orderItemEntity.Quantity);

    public static ClientOrderDto ToClientOrderDto(this ClientOrderEntity orderEntity)
    => new (orderEntity.Id, orderEntity.DateCreated,
            orderEntity.Status, orderEntity.TotalPrice,  orderEntity.BranchId,
            orderEntity.ClientOrderItems.Select(x=>x.ToClientOrderItemDto()).ToList(), orderEntity.CancellationReason);
       

    
    
        
}
