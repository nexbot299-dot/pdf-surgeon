"use client";

import { useState, useCallback } from "react";
import FileDropzone from "@/components/FileDropzone";
import { imagesToPDF } from "@/lib/pdf-utils";
import { Image as ImageIcon, X, GripVertical, Download, Loader2 } from "lucide-react";

interface ImageFile {
  id: string;
  file: File;
  name: string;
  preview: string;
}

export default function ConvertPage() {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleFiles = useCallback((newFiles: File[]) => {
    const imageFiles = newFiles
      .filter((f) => f.type.startsWith("image/"))
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        name: file.name,
        preview: URL.createObjectURL(file),
      }));
    setImages((prev) => [...prev, ...imageFiles]);
  }, []);

  const removeImage = (id: string) => {
    const image = images.find((img) => img.id === id);
    if (image) {
      URL.revokeObjectURL(image.preview);
    }
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const newImages = [...images];
    const [draggedItem] = newImages.splice(draggedIndex, 1);
    newImages.splice(index, 0, draggedItem);
    setImages(newImages);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleConvert = async () => {
    if (images.length === 0) return;

    setIsProcessing(true);
    try {
      const imageData = await Promise.all(
        images.map(async (img) => ({
          data: await img.file.arrayBuffer(),
          type: img.file.type,
        }))
      );
      const pdfBytes = await imagesToPDF(imageData);

      const blob = new Blob([pdfBytes as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "images.pdf";
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Conversion failed:", error);
      alert("Failed to convert images. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Images to PDF</h1>
        <p className="text-[var(--muted)]">
          Convert multiple images into a single PDF. Drag to reorder pages.
        </p>
      </div>

      <FileDropzone
        accept="image/png,image/jpeg,image/jpg"
        onFiles={handleFiles}
        label="Drop images here or click to browse"
      />

      {images.length > 0 && (
        <div className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium">
              {images.length} image{images.length !== 1 ? "s" : ""} selected
            </h2>
            <button
              onClick={() => {
                images.forEach((img) => URL.revokeObjectURL(img.preview));
                setImages([]);
              }}
              className="text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              Clear all
            </button>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {images.map((image, index) => (
              <div
                key={image.id}
                draggable
                onDragStart={() => handleDragStart(index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDragEnd={handleDragEnd}
                className={`relative group ${
                  draggedIndex === index ? "opacity-50" : ""
                }`}
              >
                <div className="page-thumbnail overflow-hidden">
                  <GripVertical className="absolute top-1 left-1 w-4 h-4 text-gray-400 z-10" />
                  <img
                    src={image.preview}
                    alt={image.name}
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage(image.id);
                    }}
                    className="absolute top-1 right-1 p-1 bg-black/50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X className="w-3 h-3 text-white" />
                  </button>
                </div>
                <p className="page-number truncate max-w-[120px]" title={image.name}>
                  {index + 1}
                </p>
              </div>
            ))}
          </div>

          <button
            onClick={handleConvert}
            disabled={images.length === 0 || isProcessing}
            className="btn btn-primary mt-8 w-full"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Converting...
              </>
            ) : (
              <>
                <Download className="w-5 h-5" />
                Convert & Download PDF
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}
