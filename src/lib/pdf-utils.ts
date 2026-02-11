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

export interface FormFieldInfo {
  name: string;
  type: "text" | "checkbox" | "dropdown" | "radio" | "unknown";
  value?: string | boolean;
  options?: string[]; // For dropdown/radio fields
  isReadOnly: boolean;
}

export async function getPDFFormFields(
  pdfBytes: ArrayBuffer
): Promise<FormFieldInfo[]> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const form = pdfDoc.getForm();
  const fields = form.getFields();

  return fields.map((field) => {
    const name = field.getName();
    const fieldType = field.constructor.name;
    let type: FormFieldInfo["type"] = "unknown";
    let value: string | boolean | undefined;
    let options: string[] | undefined;
    let isReadOnly = false;

    try {
      if (fieldType === "PDFTextField") {
        type = "text";
        const textField = form.getTextField(name);
        value = textField.getText() || "";
        isReadOnly = textField.isReadOnly();
      } else if (fieldType === "PDFCheckBox") {
        type = "checkbox";
        const checkbox = form.getCheckBox(name);
        value = checkbox.isChecked();
        isReadOnly = checkbox.isReadOnly();
      } else if (fieldType === "PDFDropdown") {
        type = "dropdown";
        const dropdown = form.getDropdown(name);
        options = dropdown.getOptions();
        const selected = dropdown.getSelected();
        value = selected.length > 0 ? selected[0] : "";
        isReadOnly = dropdown.isReadOnly();
      } else if (fieldType === "PDFRadioGroup") {
        type = "radio";
        const radioGroup = form.getRadioGroup(name);
        options = radioGroup.getOptions();
        value = radioGroup.getSelected() || "";
        isReadOnly = radioGroup.isReadOnly();
      }
    } catch {
      // Field type detection failed, keep as unknown
    }

    return { name, type, value, options, isReadOnly };
  });
}

export async function fillPDFForm(
  pdfBytes: ArrayBuffer,
  formData: Record<string, string | boolean>,
  flatten: boolean = false
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.load(pdfBytes);
  const form = pdfDoc.getForm();

  for (const [fieldName, value] of Object.entries(formData)) {
    try {
      const field = form.getField(fieldName);
      const fieldType = field.constructor.name;

      if (fieldType === "PDFTextField" && typeof value === "string") {
        const textField = form.getTextField(fieldName);
        if (!textField.isReadOnly()) {
          textField.setText(value);
        }
      } else if (fieldType === "PDFCheckBox" && typeof value === "boolean") {
        const checkbox = form.getCheckBox(fieldName);
        if (!checkbox.isReadOnly()) {
          if (value) {
            checkbox.check();
          } else {
            checkbox.uncheck();
          }
        }
      } else if (fieldType === "PDFDropdown" && typeof value === "string") {
        const dropdown = form.getDropdown(fieldName);
        if (!dropdown.isReadOnly()) {
          dropdown.select(value);
        }
      } else if (fieldType === "PDFRadioGroup" && typeof value === "string") {
        const radioGroup = form.getRadioGroup(fieldName);
        if (!radioGroup.isReadOnly()) {
          radioGroup.select(value);
        }
      }
    } catch {
      // Skip fields that can't be filled
      console.warn(`Could not fill field: ${fieldName}`);
    }
  }

  if (flatten) {
    form.flatten();
  }

  return pdfDoc.save();
}
