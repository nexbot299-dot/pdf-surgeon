import { PDFDocument } from "pdf-lib";

export async function mergePDFs(pdfFiles: ArrayBuffer[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();

  for (const pdfBytes of pdfFiles) {
    const pdf = await PDFDocument.load(pdfBytes);
    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach((page) => mergedPdf.addPage(page));
  }

  return mergedPdf.save();
}

export async function reorderPDFPages(
  pdfBytes: ArrayBuffer,
  pageOrder: number[]
): Promise<Uint8Array> {
  const originalPdf = await PDFDocument.load(pdfBytes);
  const newPdf = await PDFDocument.create();

  const pages = await newPdf.copyPages(originalPdf, pageOrder);
  pages.forEach((page) => newPdf.addPage(page));

  return newPdf.save();
}

export async function deletePDFPages(
  pdfBytes: ArrayBuffer,
  pagesToDelete: number[]
): Promise<Uint8Array> {
  const originalPdf = await PDFDocument.load(pdfBytes);
  const totalPages = originalPdf.getPageCount();

  const pagesToKeep = [];
  for (let i = 0; i < totalPages; i++) {
    if (!pagesToDelete.includes(i)) {
      pagesToKeep.push(i);
    }
  }

  const newPdf = await PDFDocument.create();
  const pages = await newPdf.copyPages(originalPdf, pagesToKeep);
  pages.forEach((page) => newPdf.addPage(page));

  return newPdf.save();
}

export async function imagesToPDF(images: { data: ArrayBuffer; type: string }[]): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();

  for (const image of images) {
    let img;
    if (image.type === "image/png") {
      img = await pdfDoc.embedPng(image.data);
    } else if (image.type === "image/jpeg" || image.type === "image/jpg") {
      img = await pdfDoc.embedJpg(image.data);
    } else {
      continue;
    }

    const page = pdfDoc.addPage([img.width, img.height]);
    page.drawImage(img, {
      x: 0,
      y: 0,
      width: img.width,
      height: img.height,
    });
  }

  return pdfDoc.save();
}

export async function getPDFPageCount(pdfBytes: ArrayBuffer): Promise<number> {
  const pdf = await PDFDocument.load(pdfBytes);
  return pdf.getPageCount();
}
