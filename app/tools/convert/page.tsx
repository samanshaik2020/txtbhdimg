"use client";

import { useCallback, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { useToolPhoto } from "@/components/SharedImageContext";
import { DownloadLink, Preview, useCanvasPreview, Workspace } from "../Workspace";
import styles from "../tools.module.css";

type ImageFormat = "png" | "jpg" | "webp" | "avif";

interface FormatOption {
  value: ImageFormat;
  label: string;
  mime: string;
}

const FORMAT_OPTIONS: FormatOption[] = [
  { value: "png", label: "PNG", mime: "image/png" },
  { value: "jpg", label: "JPG", mime: "image/jpeg" },
  { value: "webp", label: "WEBP", mime: "image/webp" },
  { value: "avif", label: "AVIF", mime: "image/avif" },
];

// Format conversion rules
const ALLOWED_CONVERSIONS: Record<string, ImageFormat[]> = {
  "image/png": ["jpg", "webp", "avif"],
  "image/jpeg": ["png", "webp", "avif"],
  "image/webp": ["png", "jpg"],
  "image/heic": ["jpg", "png"],
  "image/gif": ["png"],
  "image/svg+xml": ["png", "jpg"],
};

export default function ConvertImagePage() {
  const { file } = useToolPhoto();
  const formats = ALLOWED_CONVERSIONS[file.type] ?? ["png", "jpg", "webp"];
  const [target, setTarget] = useState<ImageFormat>(formats[0]);
  const [quality, setQuality] = useState(90);
  const format = FORMAT_OPTIONS.find((item) => item.value === target)!;
  const source = file.type.replace("image/", "").replace("jpeg", "jpg").replace("svg+xml", "svg");

  const convert = useCallback((canvas: HTMLCanvasElement, image: HTMLImageElement) => {
    const context = canvas.getContext("2d")!;
    if (target === "jpg") {
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(image, 0, 0);
  }, [target]);
  const { result, error } = useCanvasPreview(convert, format.mime, target === "png" ? undefined : quality / 100);

  return (
    <Workspace preview={<Preview src={result?.src} label="Preview" error={error} />}>
      <h2>{source.toUpperCase()} → {format.label}</h2>
      <div className={styles.row}>
        {formats.map((value) => (
          <button key={value} aria-pressed={target === value} onClick={() => setTarget(value)}>
            {value.toUpperCase()}
          </button>
        ))}
      </div>
      {target !== "png" && (
        <>
          <div className={styles.row}>Quality <output>{quality}%</output></div>
          <Slider aria-label="Quality" min={10} max={100} step={5} value={[quality]} onValueChange={([value]) => setQuality(value)} />
        </>
      )}
      <DownloadLink src={result?.src} filename={`${file.name.replace(/\.[^.]+$/, "")}.${target}`}>
        Download {format.label}
      </DownloadLink>
    </Workspace>
  );
}
