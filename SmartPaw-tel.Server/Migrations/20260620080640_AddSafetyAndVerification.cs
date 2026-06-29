using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SmartPawtel.Server.Migrations
{
    /// <inheritdoc />
    public partial class AddSafetyAndVerification : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Gender",
                table: "Pets",
                type: "nvarchar(10)",
                maxLength: 10,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "SpecialCareNeeds",
                table: "Pets",
                type: "nvarchar(500)",
                maxLength: 500,
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<decimal>(
                name: "Weight",
                table: "Pets",
                type: "decimal(5,2)",
                nullable: false,
                defaultValue: 0m);

            migrationBuilder.CreateTable(
                name: "PetStatusUpdates",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    BookingId = table.Column<int>(type: "int", nullable: false),
                    SitterId = table.Column<int>(type: "int", nullable: false),
                    OwnerId = table.Column<int>(type: "int", nullable: false),
                    Timestamp = table.Column<DateTime>(type: "datetime2", nullable: false),
                    PhotoUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    VideoUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    FeedingNotes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    MedicationLogs = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    Appetite = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    ActivityLevel = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    Mood = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    MedicationStatus = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    HealthObservation = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    Notes = table.Column<string>(type: "nvarchar(1000)", maxLength: 1000, nullable: false),
                    IsReviewed = table.Column<bool>(type: "bit", nullable: false),
                    ReviewedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PetStatusUpdates", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PetStatusUpdates_Bookings_BookingId",
                        column: x => x.BookingId,
                        principalTable: "Bookings",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_PetStatusUpdates_Users_OwnerId",
                        column: x => x.OwnerId,
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_PetStatusUpdates_Users_SitterId",
                        column: x => x.SitterId,
                        principalTable: "Users",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "SitterVerifications",
                columns: table => new
                {
                    SitterId = table.Column<int>(type: "int", nullable: false),
                    SelfieUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    GovIdUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    BarangayClearanceUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    PoliceClearanceUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    NbiClearanceUrl = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    References = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    PetHandlingScore = table.Column<int>(type: "int", nullable: false),
                    FeedingScore = table.Column<int>(type: "int", nullable: false),
                    GroomingScore = table.Column<int>(type: "int", nullable: false),
                    MedAssistScore = table.Column<int>(type: "int", nullable: false),
                    EmergencyCareScore = table.Column<int>(type: "int", nullable: false),
                    InterviewExpScore = table.Column<int>(type: "int", nullable: false),
                    InterviewCommScore = table.Column<int>(type: "int", nullable: false),
                    InterviewRelScore = table.Column<int>(type: "int", nullable: false),
                    InterviewProfScore = table.Column<int>(type: "int", nullable: false),
                    SvsScore = table.Column<int>(type: "int", nullable: false),
                    VerificationBadge = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    VerifiedAt = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_SitterVerifications", x => x.SitterId);
                    table.ForeignKey(
                        name: "FK_SitterVerifications_Users_SitterId",
                        column: x => x.SitterId,
                        principalTable: "Users",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_PetStatusUpdates_BookingId",
                table: "PetStatusUpdates",
                column: "BookingId");

            migrationBuilder.CreateIndex(
                name: "IX_PetStatusUpdates_OwnerId",
                table: "PetStatusUpdates",
                column: "OwnerId");

            migrationBuilder.CreateIndex(
                name: "IX_PetStatusUpdates_SitterId",
                table: "PetStatusUpdates",
                column: "SitterId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PetStatusUpdates");

            migrationBuilder.DropTable(
                name: "SitterVerifications");

            migrationBuilder.DropColumn(
                name: "Gender",
                table: "Pets");

            migrationBuilder.DropColumn(
                name: "SpecialCareNeeds",
                table: "Pets");

            migrationBuilder.DropColumn(
                name: "Weight",
                table: "Pets");
        }
    }
}
