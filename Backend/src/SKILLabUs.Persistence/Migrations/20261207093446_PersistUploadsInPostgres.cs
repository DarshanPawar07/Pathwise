using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace SKILLabUs.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class PersistUploadsInPostgres : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "StoredUploads",
                columns: table => new
                {
                    Key = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    Length = table.Column<long>(type: "bigint", nullable: false),
                    ContentType = table.Column<string>(type: "character varying(100)", maxLength: 100, nullable: false),
                    LessonMaterialId = table.Column<int>(type: "integer", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StoredUploads", x => x.Key);
                    table.ForeignKey(
                        name: "FK_StoredUploads_LessonMaterials_LessonMaterialId",
                        column: x => x.LessonMaterialId,
                        principalTable: "LessonMaterials",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "StoredUploadChunks",
                columns: table => new
                {
                    UploadKey = table.Column<string>(type: "character varying(100)", nullable: false),
                    Index = table.Column<int>(type: "integer", nullable: false),
                    Content = table.Column<byte[]>(type: "bytea", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_StoredUploadChunks", x => new { x.UploadKey, x.Index });
                    table.ForeignKey(
                        name: "FK_StoredUploadChunks_StoredUploads_UploadKey",
                        column: x => x.UploadKey,
                        principalTable: "StoredUploads",
                        principalColumn: "Key",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_StoredUploads_LessonMaterialId",
                table: "StoredUploads",
                column: "LessonMaterialId",
                unique: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "StoredUploadChunks");

            migrationBuilder.DropTable(
                name: "StoredUploads");
        }
    }
}
