using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SKILLabUs.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class PathwisePlusOrders : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "PlusOrders",
                columns: table => new
                {
                    Id = table.Column<Guid>(type: "uuid", nullable: false),
                    UserId = table.Column<int>(type: "integer", nullable: false),
                    GatewayKeyId = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    GatewayOrderId = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    GatewayPaymentId = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: true),
                    AmountPaise = table.Column<int>(type: "integer", nullable: false),
                    AccessDays = table.Column<int>(type: "integer", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: false),
                    PaidAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    AccessUntil = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    RefundedAt = table.Column<DateTime>(type: "timestamp with time zone", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlusOrders", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PlusOrders_Users_UserId",
                        column: x => x.UserId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_PlusOrders_GatewayOrderId",
                table: "PlusOrders",
                column: "GatewayOrderId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PlusOrders_GatewayPaymentId",
                table: "PlusOrders",
                column: "GatewayPaymentId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_PlusOrders_UserId_AccessUntil",
                table: "PlusOrders",
                columns: new[] { "UserId", "AccessUntil" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PlusOrders");
        }
    }
}
