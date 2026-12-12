"use client";

import Image from "next/image";
import { useEffect, useState, type ReactNode } from "react";
import { Download, LoaderCircle } from "lucide-react";
import { useToolPhoto } from "@/components/SharedImageContext";
import styles from "./tools.module.css";

type Result = { src: string; bytes: number };
type PreviewState = { result?: Result; error?: string };
type DrawImage = (canvas: HTMLCanvasElement, image: HTMLImageElement) => void;

export function useCanvasPreview(draw: DrawImage, type = "image/png", quality?: number): PreviewState {
  const { image } = useToolPhoto();
  const [preview, setPreview] = useState<PreviewState & { draw: DrawImage; type: string; quality?: number }>();

  useEffect(() => {
    let cancelled = false;
    let url: string | undefined;
    const settings = { draw, type, quality };
    const timer = window.setTimeout(() => {
      const canvas = document.createElement("canvas");
      try {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        draw(canvas, image);
        canvas.toBlob((blob) => {
          if (cancelled) return;
          if (!blob || blob.type !== type) {
            setPreview({ ...settings, error: "Couldn’t create this file. Try another size or format." });
            return;
          }
          url = URL.createObjectURL(blob);
          setPreview({ ...settings, result: { src: url, bytes: blob.size } });
        }, type, quality);
      } catch {
        setPreview({ ...settings, error: "Couldn’t render the image. Check your settings and try again." });
      }
    }, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      if (url) URL.revokeObjectURL(url);
    };
  }, [image, draw, type, quality]);

  // A download must always match the controls currently on screen.
  if (preview?.draw !== draw || preview.type !== type || preview.quality !== quality) return {};
  return preview;
}

export function Workspace({ children, preview }: { children: ReactNode; preview: ReactNode }) {
  return (
    <div className={styles.workGrid}>
      <div className={styles.controls}>{children}</div>
      <div className={styles.stage}>{preview}</div>
    </div>
  );
}

export function Preview({ src, label, error, children }: {
  src?: string;
  label: string;
  error?: string;
  children?: ReactNode;
}) {
  return (
    <figure className={styles.preview}>
      <figcaption>{label}</figcaption>
      <div>
        {src ? <Image fill unoptimized src={src} alt={label} className="object-contain" /> :
          <div role="status" className={styles.message}>
            {error || children || <LoaderCircle aria-label="Processing image" className="animate-spin" />}
          </div>}
      </div>
    </figure>
  );
}

export function DownloadLink({ src, filename, children }: {
  src?: string;
  filename: string;
  children: ReactNode;
}) {
  return (
    <a className={styles.download} href={src} download={filename} aria-disabled={!src}>
      <Download size={18} /> {children}
    </a>
  );
}
