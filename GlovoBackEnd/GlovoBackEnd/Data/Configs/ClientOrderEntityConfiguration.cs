using GlovoBackEnd.Domain.Entities.Company;
using GlovoBackEnd.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace GlovoBackEnd.Data.Configs;

public class ClientOrderEntityConfiguration : IEntityTypeConfiguration<ClientOrderEntity>
{
    public void Configure(EntityTypeBuilder<ClientOrderEntity> builder)
    {
        builder.Property(x => x.Status)
            .HasConversion<string>()   // необов'язково
            .HasMaxLength(32)
            .HasDefaultValue(OrderStatus.Pending);
    }
}