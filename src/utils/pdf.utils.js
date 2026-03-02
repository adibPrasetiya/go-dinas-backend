import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import Handlebars from "handlebars";
import puppeteer from "puppeteer";
import { PDFDocument } from "pdf-lib";

const __dirname = dirname(fileURLToPath(import.meta.url));

const TEMPLATE_MAP = {
  banyak          : join(__dirname, "../template/sp-banyak.html"),
  dua             : join(__dirname, "../template/sp-dua.html"),
  satu            : join(__dirname, "../template/sp-satu.html"),
  "daftar-bayar"  : join(__dirname, "../template/daftar-bayar.html"),
  "daftar-hadir"  : join(__dirname, "../template/daftar-hadir.html"),
  "nominatif"     : join(__dirname, "../template/nominatif.html"),
};

/**
 * Render template Handlebars menjadi PDF buffer via Puppeteer.
 * - "banyak": Portrait H1 + Landscape H2 di-generate terpisah lalu di-merge.
 * - "dua"   : Single portrait page, langsung return buffer.
 * - "satu"  : Single portrait page, langsung return buffer.
 * @param {"banyak"|"dua"|"satu"} templateKey
 * @param {object} context  — variabel untuk Handlebars
 * @returns {Promise<Buffer>} PDF buffer
 */
export const renderPDF = async (templateKey, context) => {
  const templatePath = TEMPLATE_MAP[templateKey];
  const templateSource = readFileSync(templatePath, "utf8");
  const template = Handlebars.compile(templateSource);

  const browser = await puppeteer.launch({
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });

  try {
    if (templateKey === "daftar-bayar") {
      // ── Landscape folio (33.02 × 21.59 cm) ─────────────
      const page = await browser.newPage();
      await page.setContent(template(context), { waitUntil: "networkidle0" });
      const pdfBuffer = await page.pdf({
        width: "33.02cm",
        height: "21.59cm",
        printBackground: true,
      });
      await page.close();
      return Buffer.from(pdfBuffer);
    }

    if (templateKey === "daftar-hadir" || templateKey === "nominatif") {
      // ── Landscape folio ──────────────────────────────────────
      const page = await browser.newPage();
      await page.setContent(template(context), { waitUntil: "networkidle0" });
      const pdfBuffer = await page.pdf({
        width: "33.02cm",
        height: "21.59cm",
        printBackground: true,
      });
      await page.close();
      return Buffer.from(pdfBuffer);
    }

    if (templateKey === "satu" || templateKey === "dua") {
      // ── Single portrait folio (21.59 × 33.02 cm) ────────
      const page = await browser.newPage();
      await page.setContent(template(context), { waitUntil: "networkidle0" });
      const pdfBuffer = await page.pdf({
        width: "21.59cm",
        height: "33.02cm",
        printBackground: true,
      });
      await page.close();
      return Buffer.from(pdfBuffer);
    }

    // ── Halaman 1: Portrait (badan surat) ──────────────────
    const pageH1 = await browser.newPage();
    await pageH1.setContent(
      template({ ...context, showH1: true, showH2: false }),
      { waitUntil: "networkidle0" }
    );
    const pdfH1 = await pageH1.pdf({
      width: "21.59cm",
      height: "33.02cm",
      printBackground: true,
    });
    await pageH1.close();

    // ── Halaman 2: Landscape (lampiran) ────────────────────
    const pageH2 = await browser.newPage();
    await pageH2.setContent(
      template({ ...context, showH1: false, showH2: true }),
      { waitUntil: "networkidle0" }
    );
    const pdfH2 = await pageH2.pdf({
      width: "33.02cm",
      height: "21.59cm",
      printBackground: true,
    });
    await pageH2.close();

    // ── Merge ───────────────────────────────────────────────
    const merged = await PDFDocument.create();

    const doc1 = await PDFDocument.load(pdfH1);
    const [pg1] = await merged.copyPages(doc1, [0]);
    merged.addPage(pg1);

    const doc2 = await PDFDocument.load(pdfH2);
    const [pg2] = await merged.copyPages(doc2, [0]);
    merged.addPage(pg2);

    return Buffer.from(await merged.save());
  } finally {
    await browser.close();
  }
};
