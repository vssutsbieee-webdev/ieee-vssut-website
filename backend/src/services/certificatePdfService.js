import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";

function hexToRgb(hex, fallback = rgb(0.04, 0.15, 0.25)) {
  const clean = String(hex || "").trim().replace(/^#/, "");
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return fallback;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return rgb(r, g, b);
}

function isPngBytes(bytes) {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  );
}

async function loadImageBuffer(url) {
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch certificate template (${res.status})`);
  }
  const arr = await res.arrayBuffer();
  return Buffer.from(arr);
}

function getVerifyUrl(certificateId) {
  const origin =
    process.env.CLIENT_ORIGIN?.split(",")[0]?.trim() ||
    "https://ieeevssutsb.pages.dev";
  return `${origin.replace(/\/+$/, "")}/certificates?id=${encodeURIComponent(
    certificateId
  )}`;
}

/**
 * Generates a personalized PDF certificate Buffer for a Certificate + Event.
 * Uses the event's uploaded template image if configured, or a branded fallback layout.
 */
export async function buildCertificatePdf({ certificate, event }) {
  const pdfDoc = await PDFDocument.create();
  const tpl = event?.certificateTemplate || {};
  const family = String(tpl.fontFamily || "helvetica").toLowerCase();
  const boldFont = await pdfDoc.embedFont(
    family === "times"
      ? StandardFonts.TimesRomanBold
      : family === "courier"
      ? StandardFonts.CourierBold
      : StandardFonts.HelveticaBold
  );
  const regularFont = await pdfDoc.embedFont(
    family === "times"
      ? StandardFonts.TimesRoman
      : family === "courier"
      ? StandardFonts.Courier
      : StandardFonts.Helvetica
  );
  const qrDataUrl = await QRCode.toDataURL(getVerifyUrl(certificate.certificateId), {
    width: 240,
    margin: 1,
  });
  const qrBytes = Buffer.from(qrDataUrl.split(",")[1], "base64");
  const qrImage = await pdfDoc.embedPng(qrBytes);

  if (tpl.templateUrl) {
    const imgBytes = await loadImageBuffer(tpl.templateUrl);
    const embeddedImg = isPngBytes(imgBytes)
      ? await pdfDoc.embedPng(imgBytes)
      : await pdfDoc.embedJpg(imgBytes);

    const scale = 1000 / Math.max(1, embeddedImg.width);
    const width = 1000;
    const height = Math.round(embeddedImg.height * scale);
    const page = pdfDoc.addPage([width, height]);

    page.drawImage(embeddedImg, { x: 0, y: 0, width, height });

    const textColor = hexToRgb(tpl.color);
    const fontSize = Math.max(12, Math.min(96, Number(tpl.fontSize) || 36));
    const nameText = String(certificate.recipientName || "Participant");
    const nameWidth = boldFont.widthOfTextAtSize(nameText, fontSize);
    const nameX = ((Number(tpl.nameX) ?? 50) / 100) * width - nameWidth / 2;
    const nameY = height - ((Number(tpl.nameY) ?? 50) / 100) * height - fontSize * 0.35;

    page.drawText(nameText, {
      x: Math.max(20, Math.min(width - nameWidth - 20, nameX)),
      y: Math.max(20, Math.min(height - fontSize, nameY)),
      size: fontSize,
      font: boldFont,
      color: textColor,
    });

    if (tpl.showRole && certificate.role) {
      const roleSize = Math.max(11, Math.round(fontSize * 0.5));
      const roleText = String(certificate.role);
      const roleWidth = regularFont.widthOfTextAtSize(roleText, roleSize);
      const roleX = ((Number(tpl.roleX) ?? 50) / 100) * width - roleWidth / 2;
      const roleY = height - ((Number(tpl.roleY) ?? 60) / 100) * height - roleSize * 0.35;
      page.drawText(roleText, {
        x: Math.max(20, Math.min(width - roleWidth - 20, roleX)),
        y: Math.max(16, Math.min(height - roleSize, roleY)),
        size: roleSize,
        font: regularFont,
        color: textColor,
      });
    }

    if (tpl.showId !== false && certificate.certificateId) {
      const idSize = 11;
      const idText = `ID: ${certificate.certificateId}`;
      const idWidth = regularFont.widthOfTextAtSize(idText, idSize);
      const idX = ((Number(tpl.idX) ?? 18) / 100) * width - idWidth / 2;
      const idY = height - ((Number(tpl.idY) ?? 90) / 100) * height - idSize * 0.35;
      page.drawText(idText, {
        x: Math.max(16, Math.min(width - idWidth - 16, idX)),
        y: Math.max(14, Math.min(height - idSize, idY)),
        size: idSize,
        font: regularFont,
        color: textColor,
      });
    }

    if (tpl.showQr !== false) {
      const qrSize = Math.max(48, Math.min(180, Number(tpl.qrSize) || 96));
      const qrX = ((Number(tpl.qrX) ?? 86) / 100) * width - qrSize / 2;
      const qrY = height - ((Number(tpl.qrY) ?? 82) / 100) * height - qrSize / 2;
      page.drawImage(qrImage, {
        x: Math.max(12, Math.min(width - qrSize - 12, qrX)),
        y: Math.max(12, Math.min(height - qrSize - 12, qrY)),
        width: qrSize,
        height: qrSize,
      });
    }
  } else {
    // Branded IEEE VSSUT Student Branch editable certificate (A4 Landscape 1000x707)
    const width = 1000;
    const height = 707;
    const page = pdfDoc.addPage([width, height]);
    const navy = hexToRgb(tpl.color, rgb(0.03, 0.16, 0.25));
    const ieeeBlue = hexToRgb(tpl.accentColor, rgb(0, 0.38, 0.61));
    const slate = rgb(0.32, 0.38, 0.45);

    page.drawRectangle({ x: 0, y: 0, width, height, color: rgb(0.985, 0.99, 1) });
    page.drawRectangle({
      x: 24,
      y: 24,
      width: width - 48,
      height: height - 48,
      borderColor: navy,
      borderWidth: 4,
    });
    page.drawRectangle({
      x: 34,
      y: 34,
      width: width - 68,
      height: height - 68,
      borderColor: ieeeBlue,
      borderWidth: 1.5,
    });

    const drawCentered = (text, y, size, font, color) => {
      const safe = String(text || "");
      if (!safe) return;
      const w = font.widthOfTextAtSize(safe, size);
      page.drawText(safe, { x: (width - w) / 2, y, size, font, color });
    };

    const orgLabel = tpl.orgLabel || "IEEE VSSUT STUDENT BRANCH";
    const certTitle = tpl.certTitle || "CERTIFICATE OF PARTICIPATION";
    const introLine = tpl.introLine || "This certificate is proudly presented to";
    const rawBody = tpl.bodyLine || "for active participation as {role} in";
    const bodyText = rawBody.replace(/\{role\}/gi, certificate.role || "Participant");
    const eventHeading =
      tpl.eventSubtitle || certificate.eventTitle || event?.title || "IEEE VSSUT Event";

    drawCentered(orgLabel, 585, 16, boldFont, ieeeBlue);
    drawCentered(certTitle, 525, 34, boldFont, navy);
    drawCentered(introLine, 460, 15, regularFont, slate);

    const recipient = String(certificate.recipientName || "Participant");
    const nameSize = Math.max(22, Math.min(54, Number(tpl.fontSize) || 38));
    drawCentered(recipient, 390, nameSize, boldFont, navy);
    page.drawLine({
      start: { x: 240, y: 374 },
      end: { x: 760, y: 374 },
      thickness: 1.5,
      color: ieeeBlue,
    });

    drawCentered(bodyText, 328, 15, regularFont, slate);
    drawCentered(eventHeading, 278, 24, boldFont, ieeeBlue);

    if (tpl.signatureLeft) {
      page.drawLine({
        start: { x: 260, y: 184 },
        end: { x: 440, y: 184 },
        thickness: 1,
        color: slate,
      });
      const sigW = regularFont.widthOfTextAtSize(tpl.signatureLeft, 12);
      page.drawText(tpl.signatureLeft, {
        x: 350 - sigW / 2,
        y: 164,
        size: 12,
        font: regularFont,
        color: navy,
      });
    }
    if (tpl.signatureRight) {
      page.drawLine({
        start: { x: 560, y: 184 },
        end: { x: 740, y: 184 },
        thickness: 1,
        color: slate,
      });
      const sigW = regularFont.widthOfTextAtSize(tpl.signatureRight, 12);
      page.drawText(tpl.signatureRight, {
        x: 650 - sigW / 2,
        y: 164,
        size: 12,
        font: regularFont,
        color: navy,
      });
    }

    const issuedLabel = certificate.issuedAt
      ? new Date(certificate.issuedAt).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : new Date().toLocaleDateString("en-IN");

    page.drawText(`Issued: ${issuedLabel}`, {
      x: 72,
      y: 96,
      size: 12,
      font: regularFont,
      color: slate,
    });
    page.drawText(`Certificate ID: ${certificate.certificateId}`, {
      x: 72,
      y: 74,
      size: 12,
      font: boldFont,
      color: navy,
    });

    page.drawImage(qrImage, { x: width - 165, y: 66, width: 95, height: 95 });
  }

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}
