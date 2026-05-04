using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AutomationDrone.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddIntersectionStatus : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IsProcessed",
                table: "Intersections");

            migrationBuilder.AddColumn<int>(
                name: "ProcessStatus",
                table: "Intersections",
                type: "integer",
                nullable: false,
                defaultValue: 0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "ProcessStatus",
                table: "Intersections");

            migrationBuilder.AddColumn<bool>(
                name: "IsProcessed",
                table: "Intersections",
                type: "boolean",
                nullable: false,
                defaultValue: false);
        }
    }
}
