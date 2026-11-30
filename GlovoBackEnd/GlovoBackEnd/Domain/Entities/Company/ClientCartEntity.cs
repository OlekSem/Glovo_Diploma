using GlovoBackEnd.Domain.Entities.Identity;

namespace GlovoBackEnd.Domain.Entities.Company;

public class ClientCartEntity : BaseEntity<Guid>
{
    public Guid UserId { get; set; }
    public UserEntity? User { get; set; }
    public List<ClientCartItemEntity> ClientCartItems { get; set; } = new List<ClientCartItemEntity>();

}