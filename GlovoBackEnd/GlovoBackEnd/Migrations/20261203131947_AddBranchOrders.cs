using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GlovoBackEnd.Migrations
{
    /// <inheritdoc />
    public partial class AddBranchOrders : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "BranchOrders",
                columns: table => new
                {
                    OrderId = table.Column<Guid>(type: "uuid", nullable: false),
                    BranchId = table.Column<Guid>(type: "uuid", nullable: false),
                    CourierConfirmed = table.Column<bool>(type: "boolean", nullable: false),
                    ReadyAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BranchOrders", x => new { x.OrderId, x.BranchId });
                    table.ForeignKey(
                        name: "FK_BranchOrders_CompanyBranches_BranchId",
                        column: x => x.BranchId,
                        principalTable: "CompanyBranches",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_BranchOrders_Orders_OrderId",
                        column: x => x.OrderId,
                        principalTable: "Orders",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            // Preserve visibility of orders created before branch-level preparation existed.
            migrationBuilder.Sql("""
                INSERT INTO "BranchOrders" ("OrderId", "BranchId", "CourierConfirmed")
                SELECT DISTINCT oi."OrderId", bp."BranchId", TRUE
                FROM "OrderItems" AS oi
                JOIN "BranchProducts" AS bp ON bp."Id" = oi."BranchProductId"
                JOIN "Orders" AS o ON o."Id" = oi."OrderId"
                WHERE NOT oi."IsDeleted" AND NOT o."IsDeleted";
                """);

            migrationBuilder.CreateIndex(
                name: "IX_BranchOrders_BranchId",
                table: "BranchOrders",
                column: "BranchId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "BranchOrders");
        }
    }
}
