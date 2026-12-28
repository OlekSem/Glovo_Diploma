using GlovoBackEnd.Domain.Entities.Identity;
using GlovoBackEnd.Domain.Enums;

namespace GlovoBackEnd.Domain.Entities.Company;

public class ClientOrderEntity : BaseEntity<Guid>
{
    public UserEntity? User { get; set; }
    public Guid UserId { get; set; }
    
    // Courier (null until claimed)
    public UserEntity? Courier { get; set; }
    public Guid? CourierId { get; set; }

    public List<ClientOrderItemEntity>? ClientOrderItems { get; set; } = new List<ClientOrderItemEntity>();

    public decimal? TotalPrice { get; set; }
    
    public Guid? BranchId { get; set; }
    
    public OrderStatus Status { get; set; }
    public DateTime? PaidAt { get; set; }
    public string? CancellationReason { get; set; }
}
