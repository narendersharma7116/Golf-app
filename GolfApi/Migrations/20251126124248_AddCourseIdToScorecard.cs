using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GolfApi.Migrations
{
    /// <inheritdoc />
    public partial class AddCourseIdToScorecard : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "CourseId",
                table: "Scorecards",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_Scorecards_CourseId",
                table: "Scorecards",
                column: "CourseId");

            migrationBuilder.AddForeignKey(
                name: "FK_Scorecards_Courses_CourseId",
                table: "Scorecards",
                column: "CourseId",
                principalTable: "Courses",
                principalColumn: "CourseId",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Scorecards_Courses_CourseId",
                table: "Scorecards");

            migrationBuilder.DropIndex(
                name: "IX_Scorecards_CourseId",
                table: "Scorecards");

            migrationBuilder.DropColumn(
                name: "CourseId",
                table: "Scorecards");
        }
    }
}
