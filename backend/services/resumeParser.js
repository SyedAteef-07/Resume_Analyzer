const fs = require("fs");
const mammoth = require("mammoth");
const { PDFParse } = require("pdf-parse");

async function extractResumeText(filePath, mimeType) {
  try {
    // =============================
    // PDF FILE
    // =============================
    if (mimeType === "application/pdf") {
      const fileBuffer = fs.readFileSync(filePath);

      const parser = new PDFParse({
        data: fileBuffer,
      });

      const result = await parser.getText();

      await parser.destroy();

      return result.text;
    }

    // =============================
    // DOCX FILE
    // =============================
    if (
      mimeType ===
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      const result = await mammoth.extractRawText({
        path: filePath,
      });

      return result.value;
    }

    throw new Error("Unsupported file type.");
  } catch (error) {
    console.error("Resume extraction error:", error);
    throw error;
  }
}

module.exports = {
  extractResumeText,
};