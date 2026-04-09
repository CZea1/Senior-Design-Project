using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AutomationDrone.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class AddImageDataTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<DateTime>(
                name: "CreatedTimestamp",
                table: "LocationImages",
                type: "timestamptz",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "timestamp with time zone");

            migrationBuilder.AddColumn<long>(
                name: "FlightId",
                table: "LocationImages",
                type: "bigint",
                nullable: false,
                defaultValue: 0L);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "FlightId",
                table: "LocationImages");

            migrationBuilder.AlterColumn<DateTime>(
                name: "CreatedTimestamp",
                table: "LocationImages",
                type: "timestamp with time zone",
                nullable: false,
                oldClrType: typeof(DateTime),
                oldType: "timestamptz");
        }
    }
}
