"use client";

import { useState, useCallback } from "react";
import FileDropzone from "@/components/FileDropzone";
import { reorderPDFPages, deletePDFPages, getPDFPageCount } from "@/lib/pdf-utils";
import { FileText, Trash2, Download, Loader2, GripVertical, RotateCcw } from "lucide-react";

interface PageInfo {
  index: number;
  selected: boolean;
}

export default function EditPage() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageInfo[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleFiles = useCallback(async (files: File[]) => {
    const pdfFile = files.find((f) => f.type === "application/pdf");
    if (!pdfFile) return;

    setIsLoading(true);
    try {
      const buffer = await pdfFile.arrayBuffer();
      const pageCount = await getPDFPageCount(buffer);

      setFile(pdfFile);
      setPages(
        Array.from({ length: pageCount }, (_, i) => ({
          index: i,
          selected: false,
        }))
      );
    } catch (error) {
      console.error("Failed to load PDF:", error);
      alert("Failed to load PDF. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const togglePageSelection = (index: number) => {
    setPages((prev) =>
      prev.map((page, i) =>
        i === index ? { ...page, selected: !page.selected } : page
      )
    );
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newPages = [...pages];
    const [draggedItem] = newPages.splice(draggedIndex, 1);
    newPages.splice(index, 0, draggedItem);
    setPages(newPages);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const deleteSelected = () => {
    setPages((prev) => prev.filter((page) => !page.selected));
  };

  const resetChanges = async () => {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const pageCount = await getPDFPageCount(buffer);
    setPages(
      Array.from({ length: pageCount }, (_, i) => ({
        index: i,
        selected: false,
      }))
    );
  };

  const handleSave = async () => {
    if (!file || pages.length === 0) return;

    setIsProcessing(true);
    try {
      const buffer = await file.arrayBuffer();
      const newOrder = pages.map((p) => p.index);
      const result = await reorderPDFPages(buffer, newOrder);

      const blob = new Blob([result as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `edited_${file.name}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Save failed:", error);
      alert("Failed to save PDF. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedCount = pages.filter((p) => p.selected).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Edit PDF Pages</h1>
        <p className="text-[var(--muted)]">
          Select pages to delete or drag to reorder them.
        </p>
      </div>

      {!file ? (
        <FileDropzone
          accept=".pdf,application/pdf"
          multiple={false}
          onFiles={handleFiles}
          label="Drop a PDF file here or click to browse"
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
                {pages.length} page{pages.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={resetChanges}
                className="btn btn-outline"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button
                onClick={() => {
                  setFile(null);
                  setPages([]);
                }}
                className="btn btn-outline"
              >
                Change File
              </button>
            </div>
          </div>

          {selectedCount > 0 && (
            <div className="mb-4 p-4 bg-[var(--danger)]/10 border border-[var(--danger)]/20 rounded-lg flex items-center justify-between">
              <span>
                {selectedCount} page{selectedCount !== 1 ? "s" : ""} selected
              </span>
              <button
                onClick={deleteSelected}
                className="btn btn-danger"
              >
                <Trash2 className="w-4 h-4" />
                Delete Selected
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-8 h-8 animate-spin text-[var(--primary)]" />
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-4">
              {pages.map((page, index) => (
                <div
                  key={`${page.index}-${index}`}
                  draggable
                  onDragStart={() => handleDragStart(index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  onClick={() => togglePageSelection(index)}
                  className={`relative cursor-pointer ${
                    draggedIndex === index ? "opacity-50" : ""
                  }`}
                >
                  <div
                    className={`page-thumbnail border-2 transition-colors ${
                      page.selected
                        ? "border-[var(--danger)]"
                        : "border-transparent hover:border-[var(--primary)]"
                    }`}
                  >
                    <GripVertical className="absolute top-1 left-1 w-4 h-4 text-gray-400" />
                    <span className="text-gray-800 font-bold text-2xl">
                      {page.index + 1}
                    </span>
                    {page.selected && (
                      <div className="absolute inset-0 bg-[var(--danger)]/20 rounded flex items-center justify-center">
                        <Trash2 className="w-8 h-8 text-[var(--danger)]" />
                      </div>
                    )}
                  </div>
                  <p className="page-number">Page {index + 1}</p>
                </div>
              ))}
            </div>
          )}

          {pages.length > 0 && (
            <button
              onClick={handleSave}
              disabled={isProcessing}
              className="btn btn-primary mt-8 w-full"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <Download className="w-5 h-5" />
                  Save & Download
                </>
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
