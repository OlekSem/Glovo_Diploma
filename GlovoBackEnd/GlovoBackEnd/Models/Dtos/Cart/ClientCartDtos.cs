using System.ComponentModel.DataAnnotations;
using GlovoBackEnd.Models.Dtos.Company;

namespace GlovoBackEnd.Models.Dtos.Cart;

public sealed record ClientCartItemResponseDto(
    Guid Id,
    Guid BranchProductId,
    Guid BranchId,
    Guid CompanyId,
    string CompanyName,
    string? CompanyIconUrl,
    string BranchAddress,
    ClientProductResponseDto Product,
    int Quantity
);

public sealed record ClientCartResponseDto(
    Guid Id,
    IReadOnlyList<ClientCartItemResponseDto> Items
);

public sealed record AddClientCartItemDto(
    Guid BranchProductId,
    [Range(1, int.MaxValue)] int Quantity
);

public sealed record UpdateClientCartItemQuantityDto(
    [Range(1, int.MaxValue)] int Quantity
);
    