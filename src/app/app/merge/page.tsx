"use client";

import { useState, useCallback } from "react";
import FileDropzone from "@/components/FileDropzone";
import { mergePDFs } from "@/lib/pdf-utils";
import { FileText, X, GripVertical, Download, Loader2 } from "lucide-react";

interface PDFFile {
  id: string;
  file: File;
  name: string;
}

export default function MergePage() {
  const [files, setFiles] = useState<PDFFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleFiles = useCallback((newFiles: File[]) => {
    const pdfFiles = newFiles
      .filter((f) => f.type === "application/pdf")
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        name: file.name,
      }));
    setFiles((prev) => [...prev, ...pdfFiles]);
  }, []);

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newFiles = [...files];
    const [draggedItem] = newFiles.splice(draggedIndex, 1);
    newFiles.splice(index, 0, draggedItem);
    setFiles(newFiles);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleMerge = async () => {
    if (files.length < 2) return;

    setIsProcessing(true);
    try {
      const pdfBuffers = await Promise.all(
        files.map((f) => f.file.arrayBuffer())
      );
      const merged = await mergePDFs(pdfBuffers);

      const blob = new Blob([merged as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "merged.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Merge failed:", error);
      alert("Failed to merge PDFs. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Merge PDFs</h1>
        <p className="text-[var(--muted)]">
          Combine multiple PDF files into a single document. Drag to reorder.
        </p>
      </div>

      <FileDropzone
        accept=".pdf,application/pdf"
        onFiles={handleFiles}
        label="Drop PDF files here or click to browse"
      />

      {files.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">
              {files.length} file{files.length !== 1 ? "s" : ""} selected
            </h2>
            <button
              onClick={() => setFiles([])}
              className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              Clear all
            </button>
          </div>

          <div className="space-y-2">
            {files.map((file, index) => (
              <div
                key={file.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`file-item ${
                  draggedIndex === index ? "opacity-50" : ""
                }`}
              >
                <GripVertical className="w-5 h-5 text-[var(--muted)] cursor-grab" />
                <FileText className="w-5 h-5 text-[var(--primary)]" />
                <span className="flex-1 truncate">{file.name}</span>
                <span className="text-sm text-[var(--muted)]">
                  {(file.file.size / 1024 / 1024).toFixed(2)} MB
                </span>
                <button
                  onClick={() => removeFile(file.id)}
                  className="p-1 hover:bg-[var(--background)] rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={handleMerge}
            disabled={files.length < 2 || isProcessing}
            className="btn btn-primary mt-6 w-full"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Merging...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Merge & Download
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
