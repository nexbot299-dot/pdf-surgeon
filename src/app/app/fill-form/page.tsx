"use client";

import { useState, useCallback } from "react";
import FileDropzone from "@/components/FileDropzone";
import { getPDFFormFields, fillPDFForm, FormFieldInfo } from "@/lib/pdf-utils";
import {
  FileText,
  Download,
  Loader2,
  RotateCcw,
  AlertCircle,
  CheckSquare,
  Square,
} from "lucide-react";

export default function FillFormPage() {
  const [file, setFile] = useState<File | null>(null);
  const [formFields, setFormFields] = useState<FormFieldInfo[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string | boolean>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [flatten, setFlatten] = useState(false);

  const handleFiles = useCallback(async (files: File[]) => {
    const pdfFile = files.find((f) => f.type === "application/pdf");
    if (!pdfFile) return;

    setIsLoading(true);
    try {
      const buffer = await pdfFile.arrayBuffer();
      const fields = await getPDFFormFields(buffer);

      if (fields.length === 0) {
        alert("This PDF does not contain any fillable form fields.");
        setIsLoading(false);
        return;
      }

      setFile(pdfFile);
      setFormFields(fields);

      const initialValues: Record<string, string | boolean> = {};
      fields.forEach((field) => {
        if (field.type === "checkbox") {
          initialValues[field.name] = field.value as boolean ?? false;
        } else {
          initialValues[field.name] = field.value as string ?? "";
        }
      });
      setFormValues(initialValues);
    } catch (error) {
      console.error("Failed to load PDF:", error);
      alert("Failed to load PDF. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleFieldChange = (fieldName: string, value: string | boolean) => {
    setFormValues((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const resetForm = () => {
    const initialValues: Record<string, string | boolean> = {};
    formFields.forEach((field) => {
      if (field.type === "checkbox") {
        initialValues[field.name] = field.value as boolean ?? false;
      } else {
        initialValues[field.name] = field.value as string ?? "";
      }
    });
    setFormValues(initialValues);
  };

  const handleSave = async () => {
    if (!file) return;

    setIsProcessing(true);
    try {
      const buffer = await file.arrayBuffer();
      const result = await fillPDFForm(buffer, formValues, flatten);

      const blob = new Blob([result as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `filled_${file.name}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Save failed:", error);
      alert("Failed to save PDF. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const editableFields = formFields.filter((f) => !f.isReadOnly);
  const readOnlyFields = formFields.filter((f) => f.isReadOnly);

  const renderField = (field: FormFieldInfo) => {
    const value = formValues[field.name];

    if (field.isReadOnly) {
      return (
        <div key={field.name} className="card p-4 opacity-60">
          <label className="block text-sm font-medium mb-2 text-[var(--muted)]">
            {field.name} <span className="text-xs">(Read Only)</span>
          </label>
          <div className="text-[var(--foreground)]">
            {field.type === "checkbox" ? (value ? "Checked" : "Unchecked") : String(value || "-")}
          </div>
        </div>
      );
    }

    switch (field.type) {
      case "text":
        return (
          <div key={field.name} className="card p-4">
            <label className="block text-sm font-medium mb-2">
              {field.name}
            </label>
            <input
              type="text"
              className="input w-full"
              value={value as string}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
              placeholder={`Enter ${field.name}`}
            />
          </div>
        );

      case "checkbox":
        return (
          <div key={field.name} className="card p-4">
            <label className="flex items-center gap-3 cursor-pointer">
              <button
                type="button"
                onClick={() => handleFieldChange(field.name, !value)}
                className="text-[var(--primary)]"
              >
                {value ? (
                  <CheckSquare className="w-6 h-6" />
                ) : (
                  <Square className="w-6 h-6" />
                )}
              </button>
              <span className="font-medium">{field.name}</span>
            </label>
          </div>
        );

      case "dropdown":
        return (
          <div key={field.name} className="card p-4">
            <label className="block text-sm font-medium mb-2">
              {field.name}
            </label>
            <select
              className="input w-full"
              value={value as string}
              onChange={(e) => handleFieldChange(field.name, e.target.value)}
            >
              <option value="">Select an option</option>
              {field.options?.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        );

      case "radio":
        return (
          <div key={field.name} className="card p-4">
            <label className="block text-sm font-medium mb-3">
              {field.name}
            </label>
            <div className="flex flex-wrap gap-4">
              {field.options?.map((option) => (
                <label key={option} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name={field.name}
                    value={option}
                    checked={value === option}
                    onChange={(e) => handleFieldChange(field.name, e.target.value)}
                    className="w-4 h-4 accent-[var(--primary)]"
                  />
                  <span>{option}</span>
                </label>
              ))}
            </div>
          </div>
        );

      default:
        return (
          <div key={field.name} className="card p-4 opacity-60">
            <label className="block text-sm font-medium mb-2 text-[var(--muted)]">
              {field.name} <span className="text-xs">(Unsupported field type)</span>
            </label>
          </div>
        );
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Fill PDF Form</h1>
        <p className="text-[var(--muted)]">
          Upload a PDF with form fields and fill them in directly.
        </p>
      </div>

      {!file ? (
        <FileDropzone
          accept=".pdf,application/pdf"
          multiple={false}
          onFiles={handleFiles}
          label="Drop a PDF form here or click to browse"
        />
      ) : (
        <div>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-[var(--primary)]" />
                <span className="font-medium">{file.name}</span>
              </div>
              <span className="text-[var(--muted)]">
                {editableFields.length} editable field{editableFields.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={resetForm} className="btn btn-outline">
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button
                onClick={() => {
                  setFile(null);
                  setFormFields([]);
                  setFormValues({});
                }}
                className="btn btn-outline"
              >
                Change File
              </button>
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
            </div>
          ) : (
            <>
              {editableFields.length > 0 && (
                <div className="space-y-4 mb-6">
                  <h2 className="text-xl font-semibold">Form Fields</h2>
                  <div className="grid gap-4">
                    {editableFields.map(renderField)}
                  </div>
                </div>
              )}

              {readOnlyFields.length > 0 && (
                <div className="space-y-4 mb-6">
                  <h2 className="text-lg font-medium text-[var(--muted)] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Read-Only Fields ({readOnlyFields.length})
                  </h2>
                  <div className="grid gap-4">
                    {readOnlyFields.map(renderField)}
                  </div>
                </div>
              )}

              <div className="card p-4 mb-6">
                <label className="flex items-center gap-3 cursor-pointer">
                  <button
                    type="button"
                    onClick={() => setFlatten(!flatten)}
                    className="text-[var(--primary)]"
                  >
                    {flatten ? (
                      <CheckSquare className="w-6 h-6" />
                    ) : (
                      <Square className="w-6 h-6" />
                    )}
                  </button>
                  <div>
                    <span className="font-medium">Flatten form fields</span>
                    <p className="text-sm text-[var(--muted)]">
                      Convert filled fields to static content (non-editable after download)
                    </p>
                  </div>
                </label>
              </div>

              <button
                onClick={handleSave}
                disabled={isProcessing}
                className="btn btn-primary w-full"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Download className="w-5 h-5" />
                    Download Filled PDF
                  </>
                )}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
