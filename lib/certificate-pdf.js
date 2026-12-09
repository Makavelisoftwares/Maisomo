import { readFile } from "node:fs/promises";
import path from "node:path";
import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb } from "pdf-lib";
import { siteConfig } from "@/config/site";

const hex = (value) => rgb(...[1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16) / 255));
const ORANGE = hex("#E36123");
const BLUE = hex("#34A5DE");
const TEXT = hex("#353535");

const asset = (...parts) => readFile(path.join(process.cwd(), "public", ...parts));

// Learners' names and course titles may use scripts the main font does not cover
const SCRIPTS = [
  ["ethiopic", /[ሀ-᎟ⶀ-⷟꬀-꬯]/],
  ["arabic", /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/],
];

const loadFonts = async (doc) => {
  doc.registerFontkit(fontkit);
  const embed = async (file) => doc.embedFont(await asset("fonts", file), { subset: true });
  return {
    regular: await embed("NotoSans-Regular.ttf"),
    bold: await embed("NotoSans-Bold.ttf"),
    ethiopic: await embed("NotoSansEthiopic-Regular.ttf"),
    arabic: await embed("NotoSansArabic-Regular.ttf"),
  };
};

const pickFont = (fonts, text, fallback) => {
  const match = SCRIPTS.find(([, pattern]) => pattern.test(text));
  return match ? fonts[match[0]] : fallback;
};

export const certificatePdf = async ({ certificate, template, verifyUrl }) => {
  const doc = await PDFDocument.create();
  doc.setTitle(`${template.heading} - ${certificate.learnerName}`);
  doc.setAuthor(siteConfig.organisation);

  const fonts = await loadFonts(doc);
  const page = doc.addPage([842, 595]); // A4 landscape
  const { width, height } = page.getSize();

  page.drawRectangle({ x: 20, y: 20, width: width - 40, height: height - 40, borderColor: ORANGE, borderWidth: 4 });
  page.drawRectangle({ x: 30, y: 30, width: width - 60, height: height - 60, borderColor: BLUE, borderWidth: 1 });

  const centre = (text, y, size, { font = fonts.regular, color = TEXT } = {}) => {
    const face = pickFont(fonts, text, font);
    // Shrink long names and titles to fit the page
    const fitted = Math.min(size, (size * (width - 120)) / face.widthOfTextAtSize(text, size));
    page.drawText(text, { x: (width - face.widthOfTextAtSize(text, fitted)) / 2, y, size: fitted, font: face, color });
  };

  const logo = await doc.embedPng(await asset("f2an-logo.png"));
  const logoSize = logo.scaleToFit(210, 90);
  page.drawImage(logo, { x: (width - logoSize.width) / 2, y: height - 140, ...logoSize });

  centre(template.heading, 400, 32, { font: fonts.bold, color: ORANGE });
  centre("This certifies that", 360, 13);
  centre(certificate.learnerName, 315, 30, { font: fonts.bold });
  centre(template.body, 280, 13);
  centre(certificate.courseTitle, 242, 22, { font: fonts.bold, color: BLUE });
  centre(`Completed on ${certificate.issuedAt.toISOString().slice(0, 10)}`, 208, 12);

  if (template.signatureUrl) {
    try {
      const bytes = new Uint8Array(await (await fetch(template.signatureUrl)).arrayBuffer());
      const image = bytes[0] === 0x89 ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
      const size = image.scaleToFit(160, 55);
      page.drawImage(image, { x: (width - size.width) / 2, y: 135, ...size });
    } catch (error) {
      console.error("Signature image could not be added", error.message);
    }
  }
  if (template.signatoryName) {
    page.drawLine({ start: { x: 321, y: 130 }, end: { x: 521, y: 130 }, color: TEXT, thickness: 0.5 });
    centre(template.signatoryName, 114, 12, { font: fonts.bold });
    if (template.signatoryTitle) centre(template.signatoryTitle, 100, 10);
  }

  centre(`Certificate number ${certificate.code}`, 62, 10);
  centre(`Verify at ${verifyUrl}`, 47, 9);

  return doc.save();
};
