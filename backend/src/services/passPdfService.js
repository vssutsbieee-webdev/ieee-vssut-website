import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import QRCode from "qrcode";

/**
 * Generates a one-page A4 Portrait Event Entry Pass PDF with event details,
 * participant registration details, and a scannable QR code.
 */
export async function buildEventPassPdf({ event, registration }) {
  const pdfDoc = await PDFDocument.create();
  const width = 595;
  const height = 842;
  const page = pdfDoc.addPage([width, height]);

  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const regularFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

  const navy = rgb(0.03, 0.14, 0.24);
  const ieeeBlue = rgb(0, 0.38, 0.61);
  const sky = rgb(0.22, 0.74, 0.97);
  const slate = rgb(0.32, 0.38, 0.45);
  const lightBg = rgb(0.95, 0.975, 0.995);
  const border = rgb(0.82, 0.88, 0.93);

  // Page background & outer frame
  page.drawRectangle({ x: 0, y: 0, width, height, color: rgb(1, 1, 1) });
  page.drawRectangle({
    x: 24,
    y: 24,
    width: width - 48,
    height: height - 48,
    borderColor: border,
    borderWidth: 1.5,
  });

  // Top Navy Header Band
  page.drawRectangle({ x: 24, y: height - 134, width: width - 48, height: 110, color: navy });
  page.drawRectangle({ x: 24, y: height - 138, width: width - 48, height: 4, color: sky });

  page.drawText("IEEE VSSUT STUDENT BRANCH", {
    x: 44,
    y: height - 58,
    size: 11,
    font: boldFont,
    color: sky,
  });
  page.drawText("OFFICIAL EVENT ENTRY PASS", {
    x: 44,
    y: height - 86,
    size: 21,
    font: boldFont,
    color: rgb(1, 1, 1),
  });
  page.drawText("Veer Surendra Sai University of Technology · Burla, Odisha", {
    x: 44,
    y: height - 108,
    size: 10,
    font: regularFont,
    color: rgb(0.8, 0.88, 0.95),
  });

  // Event Title & Details Card
  const drawWrapped = (text, x, startY, maxWidth, size, font, color, lineH = 16) => {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    let line = "";
    let y = startY;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(test, size) > maxWidth && line) {
        page.drawText(line, { x, y, size, font, color });
        line = word;
        y -= lineH;
      } else {
        line = test;
      }
    }
    if (line) {
      page.drawText(line, { x, y, size, font, color });
      y -= lineH;
    }
    return y;
  };

  page.drawText("EVENT DETAILS", {
    x: 44,
    y: height - 170,
    size: 10,
    font: boldFont,
    color: ieeeBlue,
  });

  let cursorY = drawWrapped(
    event?.title || "IEEE VSSUT Event",
    44,
    height - 194,
    width - 88,
    18,
    boldFont,
    navy,
    22
  );

  const eventRows = [
    ["Date / Schedule", event?.dateRange || event?.displayDate || "TBA"],
    ["Mode", String(event?.mode || "Offline").toUpperCase()],
    ["Venue", event?.venue || "VSSUT Campus, Burla"],
    [
      "Organized By",
      Array.isArray(event?.managedBy) && event.managedBy.length > 0
        ? event.managedBy.join(", ")
        : "IEEE VSSUT Student Branch",
    ],
  ];

  cursorY -= 6;
  page.drawRectangle({
    x: 44,
    y: cursorY - eventRows.length * 24 - 12,
    width: width - 88,
    height: eventRows.length * 24 + 18,
    color: lightBg,
    borderColor: border,
    borderWidth: 1,
  });

  let rowY = cursorY - 14;
  for (const [label, val] of eventRows) {
    page.drawText(`${label}:`, {
      x: 58,
      y: rowY,
      size: 10.5,
      font: boldFont,
      color: slate,
    });
    page.drawText(String(val).slice(0, 62), {
      x: 175,
      y: rowY,
      size: 10.5,
      font: regularFont,
      color: navy,
    });
    rowY -= 24;
  }

  // Participant Details Section
  cursorY = rowY - 22;
  page.drawText("PARTICIPANT DETAILS", {
    x: 44,
    y: cursorY,
    size: 10,
    font: boldFont,
    color: ieeeBlue,
  });

  const participantRows = [
    ["Full Name", registration?.fullName || "Participant"],
    ["Email", registration?.email || "-"],
    ...(registration?.phone ? [["Phone", registration.phone]] : []),
    ...(registration?.branch || registration?.year
      ? [
          [
            "Branch / Year",
            [registration.branch, registration.year].filter(Boolean).join(" · "),
          ],
        ]
      : []),
    ...(registration?.rollNumber ? [["Roll No.", registration.rollNumber]] : []),
    ...(registration?.teamName
      ? [
          [
            "Team",
            registration.teamCode
              ? `${registration.teamName} (${registration.teamCode})`
              : registration.teamName,
          ],
        ]
      : []),
    [
      "Check-In Status",
      registration?.checkedIn ? "Checked In" : "Ready for Check-In",
    ],
  ];

  cursorY -= 14;
  page.drawRectangle({
    x: 44,
    y: cursorY - participantRows.length * 22 - 12,
    width: width - 88,
    height: participantRows.length * 22 + 18,
    color: rgb(1, 1, 1),
    borderColor: border,
    borderWidth: 1,
  });

  rowY = cursorY - 14;
  for (const [label, val] of participantRows) {
    page.drawText(`${label}:`, {
      x: 58,
      y: rowY,
      size: 10.5,
      font: boldFont,
      color: slate,
    });
    page.drawText(String(val).slice(0, 58), {
      x: 175,
      y: rowY,
      size: 10.5,
      font: regularFont,
      color: navy,
    });
    rowY -= 22;
  }

  // QR Pass Box at Bottom
  const qrDataUrl = await QRCode.toDataURL(String(registration?.qrToken || ""), {
    width: 280,
    margin: 1,
  });
  const qrBytes = Buffer.from(qrDataUrl.split(",")[1], "base64");
  const qrImage = await pdfDoc.embedPng(qrBytes);

  const qrBoxY = 56;
  page.drawRectangle({
    x: 44,
    y: qrBoxY,
    width: width - 88,
    height: 150,
    color: lightBg,
    borderColor: ieeeBlue,
    borderWidth: 1.5,
  });

  page.drawImage(qrImage, {
    x: 62,
    y: qrBoxY + 15,
    width: 120,
    height: 120,
  });

  page.drawText("CHECK-IN QR PASS", {
    x: 202,
    y: qrBoxY + 114,
    size: 11,
    font: boldFont,
    color: ieeeBlue,
  });
  page.drawText("Present this QR code at the event check-in desk.", {
    x: 202,
    y: qrBoxY + 92,
    size: 11,
    font: regularFont,
    color: navy,
  });
  page.drawText(`Pass Token: ${registration?.qrToken || ""}`, {
    x: 202,
    y: qrBoxY + 66,
    size: 9.5,
    font: boldFont,
    color: slate,
  });
  page.drawText("Generated by IEEE VSSUT Student Branch Portal", {
    x: 202,
    y: qrBoxY + 34,
    size: 9,
    font: regularFont,
    color: slate,
  });

  const bytes = await pdfDoc.save();
  return Buffer.from(bytes);
}
