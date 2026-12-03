using System.ComponentModel.DataAnnotations;

namespace GlovoBackEnd.Domain.Entities.Company;

public class ClientOrderItemEntity : BaseEntity<Guid>
{
    public Guid OrderId { get; set; }
    public ClientOrderEntity? Order { get; set; }
    
    public Guid BranchProductId { get; set; }
    public BranchProductEntity BranchProduct { get; set; }
    
    public string ProductName { get; set; } = string.Empty;
    public decimal UnitPrice { get; set; }
    [Range(1, int.MaxValue)]public int Quantity { get; set; }
    
}