using System.ComponentModel.DataAnnotations;

namespace GlovoBackEnd.Domain.Entities.Company;

public class ClientCartItemEntity : BaseEntity<Guid>
{
    public Guid BranchProductId { get; set; }
    public BranchProductEntity BranchProduct { get; set; }
    
    [Range(1, int.MaxValue)]public int Quantity { get; set; }
    
    public Guid CartId { get; set; }
    public ClientCartEntity?  Cart { get; set; }
    
}