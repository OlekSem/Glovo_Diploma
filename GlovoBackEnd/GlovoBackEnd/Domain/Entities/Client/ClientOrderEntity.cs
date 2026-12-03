using GlovoBackEnd.Domain.Entities.Identity;
using GlovoBackEnd.Domain.Enums;

namespace GlovoBackEnd.Domain.Entities.Company;

public class ClientOrderEntity : BaseEntity<Guid>
{
    public UserEntity? User { get; set; }
    public Guid UserId { get; set; }

    public List<ClientOrderItemEntity>? ClientOrderItems { get; set; } = new List<ClientOrderItemEntity>();

    public decimal? TotalPrice { get; set; }
    
    public OrderStatus Status { get; set; }
}