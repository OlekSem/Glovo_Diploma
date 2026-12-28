namespace GlovoBackEnd.Domain.Entities.Company;

// A customer's order can require preparation at several independent branches.
public class BranchOrderEntity
{
    public Guid OrderId { get; set; }
    public ClientOrderEntity Order { get; set; } = null!;
    public Guid BranchId { get; set; }
    public CompanyBranchEntity Branch { get; set; } = null!;
    // Temporary placeholder until the courier workflow assigns and confirms a courier.
    public bool CourierConfirmed { get; set; } = true;
    public DateTime? PreparingAt { get; set; }
    public DateTime? ReadyAt { get; set; }
}
