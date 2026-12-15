namespace GlovoBackEnd.Domain.Enums;

public enum OrderStatus
{
    Pending = 0,          // Order created, awaiting store confirmation or payment
    AwaitingPayment = 1,  // Waiting for online payment completion
    Paid = 2,             // Payment confirmed
    Preparing = 3,        // Store/restaurant is preparing the order
    ReadyForPickup = 4,   // Packed and waiting for a courier to claim/collect
    CourierAssigned = 5,  // Courier claimed the order and is heading to the store
    InDelivery = 6,       // Courier picked up the order and is heading to the customer
    Delivered = 7,        // Completed and handed over to the customer
    Cancelled = 8,        // Cancelled before delivery
    Refunded = 9          // Money returned to the customer
}