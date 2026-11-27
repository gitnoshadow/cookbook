"use client";

import Image from "next/image";
import { useRef, useState, useId } from "react";

import { errorMessage, readJson } from "@/lib/http";

type ImageUploadProps = {
  onUpload: (url: string) => void;
  onUploadingChange?: (uploading: boolean) => void;
  currentImage?: string | null;
};

export default function ImageUpload({ onUpload, currentImage, onUploadingChange }: ImageUploadProps) {
  const [photoReady, setPhotoReady] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const statusId = useId();
  const busy = useRef(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentImage || null);
  const [uploading, setUploading] = useState(false);

  const handleClick = () => inputRef.current?.click();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || busy.current) return;
    busy.current = true;
    setError("");
    setUploaded(false);
    setPhotoReady(false);

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    onUploadingChange?.(true);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await readJson<{ url: string }>(res);
      if (!data.url) throw new Error("上傳失敗，請再試一次");
      if (data.url) {
        setPreview(data.url);
        setUploaded(true);
        onUpload(data.url);
      }
    } catch (error) {
      setError(errorMessage(error));
    } finally {
      busy.current = false;
      setUploading(false);
      onUploadingChange?.(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <button
        type="button"
        onClick={handleClick}
        disabled={uploading}
        aria-label={preview ? "更換照片" : "上傳照片"}
        aria-describedby={error ? statusId : undefined}
        className="cute-btn border-2 border-dashed w-full h-32 flex flex-col items-center justify-center gap-2"
        style={{ borderColor: "#fce4ec", background: "#fff5f7" }}
      >
        {uploading ? (
          <span className="upload-progress"><span className="upload-paws" aria-hidden="true"><i>🐾</i><i>🐾</i><i>🐾</i></span><span>正在上傳照片，喵…</span></span>
        ) : preview ? (
          <Image src={preview} alt="已上傳的照片預覽" width={320} height={128} unoptimized onLoad={() => setPhotoReady(true)} key={preview} className={`h-full w-auto object-contain rounded-lg ${uploaded && photoReady ? "photo-arrival" : ""}`} />
        ) : (
          <>
            <span className="text-3xl">📸</span>
            <span className="text-sm" style={{ color: "#79594f" }}>點擊上傳照片</span>
          </>
        )}
      </button>
      <p role="status" className="upload-status">{uploading ? "照片上傳中" : uploaded ? "✓ 照片上傳完成" : ""}</p>
      {error && <p id={statusId} role="alert" className="error-message">{error}</p>}
    </div>
  );
}
