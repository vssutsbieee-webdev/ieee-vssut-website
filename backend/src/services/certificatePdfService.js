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

async function tryEmbedRemoteImage(pdfDoc, url) {
  if (!url) return null;
  try {
    const resolved = url.startsWith("/")
      ? `${(process.env.CLIENT_ORIGIN?.split(",")[0]?.trim() || "https://ieeevssutsb.pages.dev").replace(/\/+$/, "")}${url}`
      : url;
    const bytes = await loadImageBuffer(resolved);
    return isPngBytes(bytes)
      ? await pdfDoc.embedPng(bytes)
      : await pdfDoc.embedJpg(bytes);
  } catch {
    return null;
  }
}

async function drawElementsOnPage({
  pdfDoc,
  page,
  width,
  height,
  elements,
  certificate,
  event,
  qrImage,
  issuedLabel,
  defaultColor,
  defaultAccent,
}) {
  const fontMap = {
    helvetica: {
      regular: await pdfDoc.embedFont(StandardFonts.Helvetica),
      bold: await pdfDoc.embedFont(StandardFonts.HelveticaBold),
      italic: await pdfDoc.embedFont(StandardFonts.HelveticaOblique),
      boldItalic: await pdfDoc.embedFont(StandardFonts.HelveticaBoldOblique),
    },
    times: {
      regular: await pdfDoc.embedFont(StandardFonts.TimesRoman),
      bold: await pdfDoc.embedFont(StandardFonts.TimesRomanBold),
      italic: await pdfDoc.embedFont(StandardFonts.TimesRomanItalic),
      boldItalic: await pdfDoc.embedFont(StandardFonts.TimesRomanBoldItalic),
    },
    courier: {
      regular: await pdfDoc.embedFont(StandardFonts.Courier),
      bold: await pdfDoc.embedFont(StandardFonts.CourierBold),
      italic: await pdfDoc.embedFont(StandardFonts.CourierOblique),
      boldItalic: await pdfDoc.embedFont(StandardFonts.CourierBoldOblique),
    },
  };

  const replaceVars = (raw = "") =>
    String(raw)
      .replace(/\{name\}/gi, String(certificate.recipientName || "Participant"))
      .replace(/\{role\}/gi, String(certificate.role || "Participant"))
      .replace(
        /\{event\}/gi,
        String(certificate.eventTitle || event?.title || "IEEE VSSUT Event")
      )
      .replace(/\{id\}/gi, String(certificate.certificateId || ""))
      .replace(/\{date\}/gi, issuedLabel);

  for (const el of elements) {
    if (!el || !el.type) continue;
    const xPct = Number(el.x) ?? 50;
    const yPct = Number(el.y) ?? 50;
    const px = (xPct / 100) * width;
    const py = height - (yPct / 100) * height;

    if (el.type === "text") {
      const textVal = replaceVars(el.text || "");
      if (!textVal) continue;
      const fam = fontMap[el.fontFamily] || fontMap.helvetica;
      const f =
        el.bold && el.italic
          ? fam.boldItalic
          : el.bold
          ? fam.bold
          : el.italic
          ? fam.italic
          : fam.regular;
      const sz = Math.max(8, Math.min(80, Number(el.fontSize) || 16));
      const tw = f.widthOfTextAtSize(textVal, sz);
      const drawX =
        el.align === "left"
          ? px
          : el.align === "right"
          ? px - tw
          : px - tw / 2;
      page.drawText(textVal, {
        x: Math.max(18, Math.min(width - tw - 18, drawX)),
        y: Math.max(16, Math.min(height - sz - 12, py - sz * 0.35)),
        size: sz,
        font: f,
        color: hexToRgb(el.color, defaultColor),
      });
    } else if (el.type === "line") {
      const lineW = Math.max(40, Math.min(900, Number(el.width) || 320));
      page.drawLine({
        start: { x: px - lineW / 2, y: py },
        end: { x: px + lineW / 2, y: py },
        thickness: Math.max(0.5, Number(el.thickness) || 1.5),
        color: hexToRgb(el.color, defaultAccent),
      });
    } else if (el.type === "qr") {
      const qrSz = Math.max(40, Math.min(200, Number(el.width) || 95));
      page.drawImage(qrImage, {
        x: Math.max(14, Math.min(width - qrSz - 14, px - qrSz / 2)),
        y: Math.max(14, Math.min(height - qrSz - 14, py - qrSz / 2)),
        width: qrSz,
        height: qrSz,
      });
    } else if (el.type === "image" && el.src) {
      const img = await tryEmbedRemoteImage(pdfDoc, el.src);
      if (img) {
        const maxW = Math.max(30, Math.min(450, Number(el.width) || 120));
        const maxH = maxW * 0.75;
        const ratio = Math.min(maxW / img.width, maxH / img.height);
        const w = img.width * ratio;
        const h = img.height * ratio;
        page.drawImage(img, {
          x: Math.max(12, Math.min(width - w - 12, px - w / 2)),
          y: Math.max(12, Math.min(height - h - 12, py - h / 2)),
          width: w,
          height: h,
        });
      }
    }
  }
}

/**
 * Generates a personalized PDF certificate Buffer for a Certificate + Event.
 * Uses the event's uploaded template image if configured, or a branded fallback layout.
 */
export async function buildCertificatePdf({ certificate, event }) {
  const pdfDoc = await PDFDocument.create();
  const tpl = event?.certificateTemplate || {};
  const issuedLabel = certificate.issuedAt
    ? new Date(certificate.issuedAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : new Date().toLocaleDateString("en-IN");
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
  const italicFont = await pdfDoc.embedFont(
    family === "times"
      ? StandardFonts.TimesRomanItalic
      : family === "courier"
      ? StandardFonts.CourierOblique
      : StandardFonts.HelveticaOblique
  );
  const subFont = tpl.italicSubtitle ? italicFont : regularFont;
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

    if (Array.isArray(tpl.elements) && tpl.elements.length > 0) {
      await drawElementsOnPage({
        pdfDoc,
        page,
        width,
        height,
        elements: tpl.elements,
        certificate,
        event,
        qrImage,
        issuedLabel,
        defaultColor: hexToRgb(tpl.color, rgb(0.04, 0.15, 0.25)),
        defaultAccent: hexToRgb(tpl.accentColor, rgb(0, 0.38, 0.61)),
      });
      const bytes = await pdfDoc.save();
      return Buffer.from(bytes);
    }

    const family = String(tpl.fontFamily || "helvetica").toLowerCase();
    const pickFont = async (isBold, isItalic) => {
      if (family === "times") {
        return pdfDoc.embedFont(
          isBold && isItalic
            ? StandardFonts.TimesRomanBoldItalic
            : isBold
            ? StandardFonts.TimesRomanBold
            : isItalic
            ? StandardFonts.TimesRomanItalic
            : StandardFonts.TimesRoman
        );
      }
      if (family === "courier") {
        return pdfDoc.embedFont(
          isBold && isItalic
            ? StandardFonts.CourierBoldOblique
            : isBold
            ? StandardFonts.CourierBold
            : isItalic
            ? StandardFonts.CourierOblique
            : StandardFonts.Courier
        );
      }
      return pdfDoc.embedFont(
        isBold && isItalic
          ? StandardFonts.HelveticaBoldOblique
          : isBold
          ? StandardFonts.HelveticaBold
          : isItalic
          ? StandardFonts.HelveticaOblique
          : StandardFonts.Helvetica
      );
    };

    const nameFont = await pickFont(tpl.nameBold !== false, Boolean(tpl.nameItalic));
    const roleFont = await pickFont(false, false);
    const idFont = await pickFont(Boolean(tpl.idBold), Boolean(tpl.idItalic));

    const textColor = hexToRgb(tpl.color);
    const fontSize = Math.max(12, Math.min(96, Number(tpl.fontSize) || 36));
    const nameText = String(certificate.recipientName || "Participant");
    const nameWidth = nameFont.widthOfTextAtSize(nameText, fontSize);
    const nameX = ((Number(tpl.nameX) ?? 50) / 100) * width - nameWidth / 2;
    const nameY = height - ((Number(tpl.nameY) ?? 50) / 100) * height - fontSize * 0.35;

    page.drawText(nameText, {
      x: Math.max(8, Math.min(width - nameWidth - 8, nameX)),
      y: Math.max(6, Math.min(height - fontSize - 4, nameY)),
      size: fontSize,
      font: nameFont,
      color: textColor,
    });

    if (tpl.showRole && certificate.role) {
      const roleSize = Math.max(11, Math.round(fontSize * 0.5));
      const roleText = String(certificate.role);
      const roleWidth = roleFont.widthOfTextAtSize(roleText, roleSize);
      const roleX = ((Number(tpl.roleX) ?? 50) / 100) * width - roleWidth / 2;
      const roleY = height - ((Number(tpl.roleY) ?? 60) / 100) * height - roleSize * 0.35;
      page.drawText(roleText, {
        x: Math.max(8, Math.min(width - roleWidth - 8, roleX)),
        y: Math.max(6, Math.min(height - roleSize - 4, roleY)),
        size: roleSize,
        font: roleFont,
        color: textColor,
      });
    }

    if (tpl.showId !== false && certificate.certificateId) {
      const idSize = Math.max(8, Math.min(32, Number(tpl.idFontSize) || 12));
      const idText = `Certificate ID: ${certificate.certificateId}`;
      const idWidth = idFont.widthOfTextAtSize(idText, idSize);
      const idX = ((Number(tpl.idX) ?? 50) / 100) * width - idWidth / 2;
      const idY = height - ((Number(tpl.idY) ?? 97) / 100) * height - idSize * 0.35;
      page.drawText(idText, {
        x: Math.max(8, Math.min(width - idWidth - 8, idX)),
        y: Math.max(4, Math.min(height - idSize - 2, idY)),
        size: idSize,
        font: idFont,
        color: hexToRgb(tpl.idColor, textColor),
      });
    }

    if (tpl.showQr === true) {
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
    const borderStyle = tpl.borderStyle || "double";

    page.drawRectangle({ x: 0, y: 0, width, height, color: rgb(0.985, 0.99, 1) });
    if (borderStyle === "modern") {
      page.drawRectangle({
        x: 24,
        y: 24,
        width: width - 48,
        height: height - 48,
        borderColor: ieeeBlue,
        borderWidth: 6,
      });
      page.drawRectangle({
        x: 24,
        y: height - 38,
        width: width - 48,
        height: 14,
        color: navy,
      });
    } else if (borderStyle === "minimal") {
      page.drawRectangle({
        x: 30,
        y: 30,
        width: width - 60,
        height: height - 60,
        borderColor: ieeeBlue,
        borderWidth: 1.5,
      });
    } else {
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
    }

    const [logoLeftImg, logoRightImg, sigLeftImg, sigRightImg] = await Promise.all([
      tryEmbedRemoteImage(pdfDoc, tpl.logoLeftUrl),
      tryEmbedRemoteImage(pdfDoc, tpl.logoRightUrl),
      tryEmbedRemoteImage(pdfDoc, tpl.signatureLeftImg),
      tryEmbedRemoteImage(pdfDoc, tpl.signatureRightImg),
    ]);

    const drawFittedImage = (img, boxX, boxY, maxW, maxH) => {
      if (!img) return;
      const ratio = Math.min(maxW / img.width, maxH / img.height);
      const w = img.width * ratio;
      const h = img.height * ratio;
      page.drawImage(img, {
        x: boxX + (maxW - w) / 2,
        y: boxY + (maxH - h) / 2,
        width: w,
        height: h,
      });
    };

    drawFittedImage(logoLeftImg, 64, height - 135, 110, 72);
    drawFittedImage(logoRightImg, width - 174, height - 135, 110, 72);

    if (Array.isArray(tpl.elements) && tpl.elements.length > 0) {
      await drawElementsOnPage({
        pdfDoc,
        page,
        width,
        height,
        elements: tpl.elements,
        certificate,
        event,
        qrImage,
        issuedLabel,
        defaultColor: navy,
        defaultAccent: ieeeBlue,
      });

      const bytes = await pdfDoc.save();
      return Buffer.from(bytes);
    }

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

    const titleSize = Math.max(22, Math.min(46, Number(tpl.titleFontSize) || 34));
    drawCentered(orgLabel, 585, 16, boldFont, ieeeBlue);
    drawCentered(certTitle, 525, titleSize, boldFont, navy);
    drawCentered(introLine, 460, 15, subFont, slate);

    const recipient = String(certificate.recipientName || "Participant");
    const nameSize = Math.max(22, Math.min(54, Number(tpl.fontSize) || 38));
    drawCentered(recipient, 390, nameSize, boldFont, navy);
    page.drawLine({
      start: { x: 240, y: 374 },
      end: { x: 760, y: 374 },
      thickness: 1.5,
      color: ieeeBlue,
    });

    drawCentered(bodyText, 328, 15, subFont, slate);
    drawCentered(eventHeading, 278, 24, boldFont, ieeeBlue);

    if (tpl.signatureLeft || sigLeftImg) {
      drawFittedImage(sigLeftImg, 275, 188, 150, 52);
      page.drawLine({
        start: { x: 260, y: 184 },
        end: { x: 440, y: 184 },
        thickness: 1,
        color: slate,
      });
      if (tpl.signatureLeft) {
        const sigW = regularFont.widthOfTextAtSize(tpl.signatureLeft, 12);
        page.drawText(tpl.signatureLeft, {
          x: 350 - sigW / 2,
          y: 164,
          size: 12,
          font: regularFont,
          color: navy,
        });
      }
    }
    if (tpl.signatureRight || sigRightImg) {
      drawFittedImage(sigRightImg, 575, 188, 150, 52);
      page.drawLine({
        start: { x: 560, y: 184 },
        end: { x: 740, y: 184 },
        thickness: 1,
        color: slate,
      });
      if (tpl.signatureRight) {
        const sigW = regularFont.widthOfTextAtSize(tpl.signatureRight, 12);
        page.drawText(tpl.signatureRight, {
          x: 650 - sigW / 2,
          y: 164,
          size: 12,
          font: regularFont,
          color: navy,
        });
      }
    }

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

    if (tpl.showQr === true) {
      page.drawImage(qrImage, { x: width - 165, y: 66, width: 95, height: 95 });
    }
  }

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}
