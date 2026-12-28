using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GlovoBackEnd.Migrations
{
    /// <inheritdoc />
    public partial class AddOrderProcessing : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CancellationReason",
                table: "Orders",
                type: "text",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "PaidAt",
                table: "Orders",
                type: "timestamp with time zone",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "PreparingAt",
                table: "BranchOrders",
                type: "timestamp with time zone",
                nullable: true);

            // Existing orders do not record the payment time. Start a fresh search window for
            // previously paid orders rather than cancelling them immediately after deployment.
            migrationBuilder.Sql("""
                UPDATE "Orders" SET "PaidAt" = CURRENT_TIMESTAMP
                WHERE "Status" IN (2, 3, 4, 5, 6, 7, 9);
                UPDATE "BranchOrders" AS b SET "PreparingAt" = COALESCE(b."ReadyAt", CURRENT_TIMESTAMP)
                FROM "Orders" AS o
                WHERE b."OrderId" = o."Id" AND (b."ReadyAt" IS NOT NULL OR o."Status" IN (3, 4, 6, 7));
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CancellationReason",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "PaidAt",
                table: "Orders");

            migrationBuilder.DropColumn(
                name: "PreparingAt",
                table: "BranchOrders");
        }
    }
}
