"use client";

import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import { useToolPhoto } from "@/components/SharedImageContext";
import { DownloadLink, Preview, useCanvasPreview, Workspace } from "../Workspace";
import styles from "../tools.module.css";

function drawPhoto(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const context = canvas.getContext("2d")!;
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0);
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function CompressImagePage() {
  const { file, image } = useToolPhoto();
  const [quality, setQuality] = useState(80);
  const { result, error } = useCanvasPreview(drawPhoto, "image/jpeg", quality / 100);
  const savings = result ? Math.round((1 - result.bytes / file.size) * 100) : 0;

  return (
    <Workspace preview={
      <>
        <Preview src={image.src} label={`Original · ${formatSize(file.size)}`} />
        <Preview src={result?.src} label={result ? `JPEG · ${formatSize(result.bytes)}` : "JPEG"} error={error} />
      </>
    }>
      <div className={styles.row}><h2>JPEG quality</h2><output>{quality}%</output></div>
      <Slider aria-label="JPEG quality" value={[quality]} onValueChange={([value]) => setQuality(value)} min={10} max={100} step={5} />
      <p aria-live="polite">
        {savings > 0 ? `Your file is ${savings}% smaller.` : "Lower the quality to reduce the file size."}
      </p>
      <DownloadLink src={result?.src} filename={`compressed-${file.name.replace(/\.[^.]+$/, "")}.jpg`}>Download JPG</DownloadLink>
    </Workspace>
  );
}
