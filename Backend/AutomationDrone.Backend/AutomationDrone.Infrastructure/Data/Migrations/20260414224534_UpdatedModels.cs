using System;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace AutomationDrone.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class UpdatedModels : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "LocationImages");

            migrationBuilder.DropTable(
                name: "Locations");

            migrationBuilder.DropIndex(
                name: "IX_FlightData_FlightId",
                table: "FlightData");

            migrationBuilder.RenameColumn(
                name: "FieldLocations",
                table: "Fields",
                newName: "FieldIntersections");

            migrationBuilder.AlterColumn<bool>(
                name: "IsAnalyzed",
                table: "Flights",
                type: "boolean",
                nullable: false,
                defaultValue: false,
                oldClrType: typeof(bool),
                oldType: "boolean");

            migrationBuilder.AddColumn<long>(
                name: "FieldId",
                table: "Flights",
                type: "bigint",
                nullable: false,
                defaultValue: 0L);

            migrationBuilder.AddColumn<string>(
                name: "FlightName",
                table: "Flights",
                type: "character varying(256)",
                maxLength: 256,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AlterColumn<string>(
                name: "UserId",
                table: "Fields",
                type: "character varying(128)",
                maxLength: 128,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.AlterColumn<string>(
                name: "FieldName",
                table: "Fields",
                type: "character varying(256)",
                maxLength: 256,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.AddColumn<string>(
                name: "FieldBoundaries",
                table: "Fields",
                type: "jsonb",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ImagePath",
                table: "Fields",
                type: "character varying(512)",
                maxLength: 512,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AlterColumn<string>(
                name: "UserId",
                table: "AppUsers",
                type: "character varying(128)",
                maxLength: 128,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "text");

            migrationBuilder.CreateTable(
                name: "Intersections",
                columns: table => new
                {
                    IntersectionId = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    FlightDataId = table.Column<long>(type: "bigint", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false),
                    Timestamp = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    Latitude = table.Column<double>(type: "double precision", nullable: false),
                    Longitude = table.Column<double>(type: "double precision", nullable: false),
                    AltitudeInMeters = table.Column<double>(type: "double precision", nullable: true),
                    OriginalImagePath = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: false),
                    IsProcessed = table.Column<bool>(type: "boolean", nullable: false, defaultValue: false),
                    ProcessedImagePath = table.Column<string>(type: "character varying(512)", maxLength: 512, nullable: true),
                    AnalysisResult = table.Column<string>(type: "text", nullable: true),
                    ProcessedTimestamp = table.Column<DateTime>(type: "timestamptz", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Intersections", x => x.IntersectionId);
                    table.ForeignKey(
                        name: "FK_Intersections_FlightData_FlightDataId",
                        column: x => x.FlightDataId,
                        principalTable: "FlightData",
                        principalColumn: "FlightDataId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Flights_FieldId",
                table: "Flights",
                column: "FieldId");

            migrationBuilder.CreateIndex(
                name: "IX_FlightData_FlightId",
                table: "FlightData",
                column: "FlightId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Intersections_FlightDataId",
                table: "Intersections",
                column: "FlightDataId");

            migrationBuilder.CreateIndex(
                name: "IX_Intersections_UserId",
                table: "Intersections",
                column: "UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_Flights_Fields_FieldId",
                table: "Flights",
                column: "FieldId",
                principalTable: "Fields",
                principalColumn: "FieldId",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Flights_Fields_FieldId",
                table: "Flights");

            migrationBuilder.DropTable(
                name: "Intersections");

            migrationBuilder.DropIndex(
                name: "IX_Flights_FieldId",
                table: "Flights");

            migrationBuilder.DropIndex(
                name: "IX_FlightData_FlightId",
                table: "FlightData");

            migrationBuilder.DropColumn(
                name: "FieldId",
                table: "Flights");

            migrationBuilder.DropColumn(
                name: "FlightName",
                table: "Flights");

            migrationBuilder.DropColumn(
                name: "FieldBoundaries",
                table: "Fields");

            migrationBuilder.DropColumn(
                name: "ImagePath",
                table: "Fields");

            migrationBuilder.RenameColumn(
                name: "FieldIntersections",
                table: "Fields",
                newName: "FieldLocations");

            migrationBuilder.AlterColumn<bool>(
                name: "IsAnalyzed",
                table: "Flights",
                type: "boolean",
                nullable: false,
                oldClrType: typeof(bool),
                oldType: "boolean",
                oldDefaultValue: false);

            migrationBuilder.AlterColumn<string>(
                name: "UserId",
                table: "Fields",
                type: "text",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(128)",
                oldMaxLength: 128);

            migrationBuilder.AlterColumn<string>(
                name: "FieldName",
                table: "Fields",
                type: "text",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(256)",
                oldMaxLength: 256);

            migrationBuilder.AlterColumn<string>(
                name: "UserId",
                table: "AppUsers",
                type: "text",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "character varying(128)",
                oldMaxLength: 128);

            migrationBuilder.CreateTable(
                name: "Locations",
                columns: table => new
                {
                    LocationId = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    FlightDataId = table.Column<long>(type: "bigint", nullable: false),
                    AltitudeInMeters = table.Column<double>(type: "double precision", nullable: true),
                    Latitude = table.Column<double>(type: "double precision", nullable: false),
                    Longitude = table.Column<double>(type: "double precision", nullable: false),
                    Timestamp = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    UserId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Locations", x => x.LocationId);
                    table.ForeignKey(
                        name: "FK_Locations_FlightData_FlightDataId",
                        column: x => x.FlightDataId,
                        principalTable: "FlightData",
                        principalColumn: "FlightDataId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "LocationImages",
                columns: table => new
                {
                    LocationImageId = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    FlightDataId = table.Column<long>(type: "bigint", nullable: false),
                    LocationId = table.Column<long>(type: "bigint", nullable: false),
                    AnalysisResult = table.Column<string>(type: "text", nullable: true),
                    CreatedTimestamp = table.Column<DateTime>(type: "timestamptz", nullable: false),
                    FlightId = table.Column<long>(type: "bigint", nullable: false),
                    OriginalImagePath = table.Column<string>(type: "text", nullable: false),
                    ProcessedImagePath = table.Column<string>(type: "text", nullable: true),
                    ProcessedTimestamp = table.Column<DateTime>(type: "timestamp with time zone", nullable: true),
                    UserId = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LocationImages", x => x.LocationImageId);
                    table.ForeignKey(
                        name: "FK_LocationImages_FlightData_FlightDataId",
                        column: x => x.FlightDataId,
                        principalTable: "FlightData",
                        principalColumn: "FlightDataId",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_LocationImages_Locations_LocationId",
                        column: x => x.LocationId,
                        principalTable: "Locations",
                        principalColumn: "LocationId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_FlightData_FlightId",
                table: "FlightData",
                column: "FlightId");

            migrationBuilder.CreateIndex(
                name: "IX_LocationImages_FlightDataId",
                table: "LocationImages",
                column: "FlightDataId");

            migrationBuilder.CreateIndex(
                name: "IX_LocationImages_LocationId",
                table: "LocationImages",
                column: "LocationId",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Locations_FlightDataId",
                table: "Locations",
                column: "FlightDataId");

            migrationBuilder.CreateIndex(
                name: "IX_Locations_UserId",
                table: "Locations",
                column: "UserId");
        }
    }
}
