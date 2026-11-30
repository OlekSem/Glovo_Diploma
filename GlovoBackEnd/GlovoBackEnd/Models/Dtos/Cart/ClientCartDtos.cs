using GlovoBackEnd.Models.Dtos.Company;

namespace GlovoBackEnd.Models.Dtos.Cart;

public sealed record ClientCartItemResponseDto(
    Guid Id,
    ClientProductResponseDto Product,
    int Quantity
);

public sealed record ClientCartResponseDto(
    Guid Id,
    IReadOnlyList<ClientCartItemResponseDto> Items
);

public sealed record AddClientCartItemDto(
    Guid BranchProductId,
    int Quantity
);
    