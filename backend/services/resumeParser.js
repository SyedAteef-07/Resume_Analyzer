const mammoth = require("mammoth");
const { PDFParse } = require("pdf-parse");

const PDF = "application/pdf";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

async function extractResumeText(buffer, type) {
  if (type === PDF && buffer.subarray(0, 1024).includes("%PDF-")) {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    try {
      return (await parser.getText()).text;
    } finally {
      await parser.destroy();
    }
  }

  if (type === DOCX && buffer.subarray(0, 4).equals(Buffer.from([0x50, 0x4b, 3, 4]))) {
    return (await mammoth.extractRawText({ buffer })).value;
  }

  throw new Error("Unsupported resume format");
}

module.exports = { extractResumeText, PDF, DOCX };
