"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ImageIcon, LoaderCircle, Upload } from "lucide-react";
import { useEditorStore } from "@/lib/store";
import type { ToolPhoto } from "@/components/SharedImageContext";

interface PhotoPickerProps {
  sample?: string;
  onSelect: (photo: ToolPhoto) => void;
  label?: string;
  pending?: boolean;
}

export function PhotoPicker({ sample, onSelect, label = "Upload image", pending }: PhotoPickerProps) {
  const input = useRef<HTMLInputElement>(null);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState(false);
  const busy = opening || pending;

  async function openPhoto(selected?: File) {
    setOpening(true);
    setError(false);
    const image = new Image();
    try {
      let file = selected;
      if (!file) {
        const response = await fetch(`/home/${sample}.webp`);
        if (!response.ok) throw new Error("Sample unavailable");
        file = new File([await response.blob()], `${sample}.webp`, { type: "image/webp" });
      }
      image.src = URL.createObjectURL(file);
      await image.decode();
      onSelect({ file, image });
    } catch {
      if (image.src) URL.revokeObjectURL(image.src);
      setError(true);
    } finally {
      setOpening(false);
    }
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (file) void openPhoto(file);
        }}
      />
      <button disabled={busy} onClick={() => input.current?.click()}>
        {busy ? <LoaderCircle className="animate-spin" size={19} /> : <Upload size={19} />}
        {busy ? "Opening…" : label}
      </button>
      {sample && (
        <button disabled={busy} onClick={() => openPhoto()}>
          <ImageIcon size={18} /> Try sample
        </button>
      )}
      {error && <p role="alert">Couldn’t open this image. Try another JPG, PNG, or WebP.</p>}
    </>
  );
}

export function UploadButton() {
  const router = useRouter();
  const loadImage = useEditorStore((state) => state.loadImage);
  const [pending, startTransition] = useTransition();

  return (
    <PhotoPicker
      pending={pending}
      onSelect={({ file, image }) => {
        URL.revokeObjectURL(image.src);
        void loadImage(file);
        startTransition(() => router.push("/editor"));
      }}
    />
  );
}
