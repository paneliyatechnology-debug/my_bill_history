"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { PenTool, X, Sparkles, UploadCloud, Trash2, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";

interface SignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveSignature: (signatureData: string) => void | Promise<void>;
  existingSignature?: string | null;
}

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = ["image/png", "image/jpeg", "image/jpg", "image/webp"];

export function SignatureModal({
  isOpen,
  onClose,
  onSaveSignature,
  existingSignature,
}: SignatureModalProps) {
  const [tab, setTab] = useState<"draw" | "upload" | "text">("draw");
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isDrawingRef = useRef(false);

  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);

  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [textName, setTextName] = useState("");
  const [textDesignation, setTextDesignation] = useState("Authorized Signatory");

  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Reset transient state each time modal opens
  useEffect(() => {
    if (!isOpen) return;
    isDrawingRef.current = false;
    setIsDrawing(false);
    setHasDrawn(false);
    setUploadError(null);
    setSaveError(null);
    setIsDragging(false);
    setIsSaving(false);
    setUploadedPreview(null);
    setUploadedFileName(null);
  }, [isOpen]);

  // Configure canvas context when draw tab is active
  const initCanvasContext = useCallback((ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = "#1E293B";
    ctx.fillStyle = "#1E293B";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
  }, []);

  useEffect(() => {
    if (!isOpen || tab !== "draw") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    initCanvasContext(ctx);
  }, [isOpen, tab, initCanvasContext]);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSaving) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isSaving, onClose]);

  if (!isOpen) return null;

  const getCanvasCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    let clientX = 0;
    let clientY = 0;
    if ("touches" in e) {
      const touch = e.touches[0] || e.changedTouches[0];
      if (!touch) return { x: 0, y: 0 };
      clientX = touch.clientX;
      clientY = touch.clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    const scaleX = canvas.width / (rect.width || 1);
    const scaleY = canvas.height / (rect.height || 1);
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if ("touches" in e) {
      e.preventDefault();
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    initCanvasContext(ctx);
    isDrawingRef.current = true;
    setIsDrawing(true);
    setHasDrawn(true);
    setSaveError(null);

    const { x, y } = getCanvasCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    // Draw a dot so single click/tap is visible
    ctx.arc(x, y, 1.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawingRef.current) return;
    if ("touches" in e) {
      e.preventDefault();
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { x, y } = getCanvasCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    isDrawingRef.current = false;
    if (isDrawing) setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
    setSaveError(null);
  };

  const handleQuickSign = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.font = "italic bold 32px 'Brush Script MT', 'Dancing Script', cursive, serif";
    ctx.fillStyle = "#1E3A8A";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("Authorized Sign", canvas.width / 2, canvas.height / 2 - 10);
    ctx.font = "500 12px sans-serif";
    ctx.fillStyle = "#64748B";
    ctx.fillText("Authorized Signatory", canvas.width / 2, canvas.height / 2 + 24);
    ctx.restore();
    initCanvasContext(ctx);
    setHasDrawn(true);
    setSaveError(null);
  };

  const processImageFile = (file: File) => {
    setUploadError(null);
    setSaveError(null);

    if (!ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())) {
      setUploadError("Please upload a valid PNG, JPG, or WebP image file.");
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setUploadError("Image size must be 2 MB or smaller.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setUploadedPreview(reader.result);
        setUploadedFileName(file.name);
      } else {
        setUploadError("Could not read the selected image file.");
      }
    };
    reader.onerror = () => {
      setUploadError("Failed to read the selected image. Please try another file.");
    };
    reader.readAsDataURL(file);
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
    // Reset input value so the same file can be re-selected
    e.target.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const clearUploadedImage = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setUploadedPreview(null);
    setUploadedFileName(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const generateTextSignature = (): string | null => {
    const name = textName.trim();
    if (!name) return null;
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 200;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = "italic bold 52px 'Brush Script MT', 'Dancing Script', cursive, serif";
    ctx.fillStyle = "#1E3A8A";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(name, 300, 88, 540);

    const desig = textDesignation.trim();
    if (desig) {
      ctx.font = "500 22px sans-serif";
      ctx.fillStyle = "#64748B";
      ctx.fillText(desig, 300, 148, 540);
    }

    return canvas.toDataURL("image/png");
  };

  const canSave =
    (tab === "draw" && hasDrawn) ||
    (tab === "upload" && Boolean(uploadedPreview)) ||
    (tab === "text" && textName.trim().length > 0);

  const handleSave = async () => {
    setSaveError(null);
    let dataUrl: string | null = null;

    if (tab === "draw") {
      const canvas = canvasRef.current;
      if (!canvas || !hasDrawn) {
        setSaveError("Please draw your signature first.");
        return;
      }
      // Export onto white background for clean PDF/print rendering
      const exportCanvas = document.createElement("canvas");
      exportCanvas.width = canvas.width;
      exportCanvas.height = canvas.height;
      const exportCtx = exportCanvas.getContext("2d");
      if (exportCtx) {
        exportCtx.fillStyle = "#ffffff";
        exportCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);
        exportCtx.drawImage(canvas, 0, 0);
        dataUrl = exportCanvas.toDataURL("image/png");
      } else {
        dataUrl = canvas.toDataURL("image/png");
      }
    } else if (tab === "upload") {
      if (!uploadedPreview) {
        setUploadError("Please select a signature image to upload.");
        return;
      }
      dataUrl = uploadedPreview;
    } else if (tab === "text") {
      dataUrl = generateTextSignature();
      if (!dataUrl) {
        setSaveError("Please enter a signatory name.");
        return;
      }
    }

    if (!dataUrl) return;

    try {
      setIsSaving(true);
      await onSaveSignature(dataUrl);
      onClose();
    } catch (err: any) {
      setSaveError(err?.message || "Could not save signature. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleTabChange = (nextTab: "draw" | "upload" | "text") => {
    setTab(nextTab);
    setSaveError(null);
    setUploadError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-2xs flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSaving) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <PenTool className="w-5 h-5 text-[#1677E8]" />
            <div>
              <h2 className="text-[15px] font-semibold text-[#182230]">
                Add Signature
              </h2>
              <p className="text-xs text-slate-500">
                Draw, upload or generate your official invoice signature
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer disabled:opacity-40"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 border-b border-slate-200 flex items-center gap-4 bg-slate-50/70">
          <button
            type="button"
            onClick={() => handleTabChange("draw")}
            className={`py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              tab === "draw"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Draw Signature
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("upload")}
            className={`py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              tab === "upload"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Upload Image
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("text")}
            className={`py-2.5 text-xs font-bold border-b-2 transition-all cursor-pointer ${
              tab === "text"
                ? "border-blue-600 text-blue-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Type Name
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-6 space-y-4">
          {tab === "draw" && (
            <div className="space-y-3">
              <div className="border-2 border-dashed border-slate-300 rounded-xl overflow-hidden bg-white relative">
                <canvas
                  ref={canvasRef}
                  width={380}
                  height={150}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                  className="w-full h-[150px] cursor-crosshair touch-none block"
                />
                {!hasDrawn && (
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center text-xs text-slate-400 font-medium">
                    Sign with mouse or stylus here
                  </div>
                )}
              </div>
              <div className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleClear}
                    className="text-slate-500 hover:text-rose-600 font-bold cursor-pointer"
                  >
                    Clear Canvas
                  </button>
                  <span className="text-slate-300">|</span>
                  <button
                    type="button"
                    onClick={handleQuickSign}
                    className="text-blue-600 hover:text-blue-700 font-bold hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Use Sample Sign</span>
                  </button>
                </div>
                <span className="text-[11px] text-slate-400">
                  Signature line auto-aligns
                </span>
              </div>
            </div>
          )}

          {tab === "upload" && (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleUploadImage}
                className="hidden"
              />
              <div
                role="button"
                tabIndex={0}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors cursor-pointer relative ${
                  isDragging
                    ? "border-blue-500 bg-blue-50/70"
                    : uploadError
                      ? "border-rose-300 bg-rose-50/40"
                      : uploadedPreview
                        ? "border-emerald-300 bg-white"
                        : "border-slate-300 bg-slate-50 hover:bg-slate-100"
                }`}
              >
                {uploadedPreview ? (
                  <div className="space-y-2.5">
                    <div className="bg-white border border-slate-200 rounded-lg p-3 flex items-center justify-center min-h-[110px]">
                      <img
                        src={uploadedPreview}
                        alt="Uploaded signature preview"
                        className="max-h-[96px] max-w-full object-contain"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600 truncate inline-flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span className="truncate">{uploadedFileName || "Signature ready"}</span>
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            fileInputRef.current?.click();
                          }}
                          className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                        >
                          Change
                        </button>
                        <button
                          type="button"
                          onClick={clearUploadedImage}
                          className="text-rose-500 hover:text-rose-700 p-1 cursor-pointer"
                          title="Remove image"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-2">
                    <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-700">
                      Click to upload signature image
                    </p>
                    <p className="text-[10px] text-slate-500 mt-1">
                      PNG, JPG or WebP (max 2 MB). Drag &amp; drop also supported.
                    </p>
                  </div>
                )}
              </div>

              {uploadError && (
                <p className="text-xs text-rose-600 flex items-center gap-1.5 font-medium">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{uploadError}</span>
                </p>
              )}
            </div>
          )}

          {tab === "text" && (
            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Signatory Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rajesh Sharma"
                  value={textName}
                  onChange={(e) => {
                    setTextName(e.target.value);
                    setSaveError(null);
                  }}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-900 font-normal h-10 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  Designation
                </label>
                <input
                  type="text"
                  placeholder="e.g. Authorized Signatory / Director"
                  value={textDesignation}
                  onChange={(e) => setTextDesignation(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-[13px] text-slate-700 h-10 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </div>
              {/* Live preview */}
              <div className="border border-dashed border-slate-300 rounded-xl bg-white p-4 text-center min-h-[88px] flex flex-col items-center justify-center">
                {textName.trim() ? (
                  <>
                    <p
                      className="text-2xl font-bold italic text-[#1E3A8A] leading-tight"
                      style={{ fontFamily: "'Brush Script MT', 'Dancing Script', cursive, serif" }}
                    >
                      {textName.trim()}
                    </p>
                    {textDesignation.trim() && (
                      <p className="text-[11px] text-slate-500 mt-1">{textDesignation.trim()}</p>
                    )}
                  </>
                ) : (
                  <p className="text-xs text-slate-400">Live signature preview</p>
                )}
              </div>
            </div>
          )}

          {/* Existing saved signature preview */}
          {existingSignature && !uploadedPreview && (
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 flex items-center justify-between gap-3">
              <div className="text-[11px] text-slate-600">
                <p className="font-semibold text-slate-700">Current saved signature</p>
                <p className="text-slate-400">Save a new one above to replace it</p>
              </div>
              <div className="bg-white border border-slate-200 rounded-lg px-2 py-1 h-10 w-24 flex items-center justify-center shrink-0">
                <img
                  src={existingSignature}
                  alt="Current signature"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </div>
          )}

          {saveError && (
            <p className="text-xs text-rose-600 flex items-center gap-1.5 font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{saveError}</span>
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isSaving}
            className="h-9 px-3 border border-slate-300 hover:bg-slate-100 rounded-xl text-[13px] font-medium text-slate-700 transition-colors cursor-pointer disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave || isSaving}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-[13px] font-medium shadow-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 cursor-pointer"
          >
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isSaving ? "Saving..." : "Save Signature"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
