"use client";

import { useCallback, useState } from "react";
import { FlipHorizontal, FlipVertical, RotateCcw, RotateCw } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { useToolPhoto } from "@/components/SharedImageContext";
import { DownloadLink, Preview, useCanvasPreview, Workspace } from "../Workspace";
import styles from "../tools.module.css";

export default function RotateImagePage() {
  const { file } = useToolPhoto();
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [flipV, setFlipV] = useState(false);
  const rotate = useCallback((canvas: HTMLCanvasElement, image: HTMLImageElement) => {
    const rad = (rotation * Math.PI) / 180;
    const sin = Math.abs(Math.sin(rad));
    const cos = Math.abs(Math.cos(rad));
    canvas.width = Math.round(image.width * cos + image.height * sin);
    canvas.height = Math.round(image.width * sin + image.height * cos);
    const context = canvas.getContext("2d")!;
    context.translate(canvas.width / 2, canvas.height / 2);
    context.rotate(rad);
    context.scale(flipH ? -1 : 1, flipV ? -1 : 1);
    context.drawImage(image, -image.width / 2, -image.height / 2);
  }, [rotation, flipH, flipV]);
  const { result, error } = useCanvasPreview(rotate);

  function turn(degrees: number) {
    setRotation((angle) => ((angle + degrees + 540) % 360) - 180);
  }

  return (
    <Workspace preview={<Preview src={result?.src} label="Preview" error={error} />}>
      <div className={styles.row}><h2>Rotation</h2><output>{rotation}°</output></div>
      <Slider aria-label="Rotation" value={[rotation]} onValueChange={([value]) => setRotation(value)} min={-180} max={180} />
      <div className={styles.row}>
        <button onClick={() => turn(-90)}><RotateCcw size={16} /> −90°</button>
        <button onClick={() => setRotation(0)}>0°</button>
        <button onClick={() => turn(90)}><RotateCw size={16} /> +90°</button>
      </div>
      <div className={styles.row}>
        <button aria-pressed={flipH} onClick={() => setFlipH(!flipH)}><FlipHorizontal size={16} /> Horizontal</button>
        <button aria-pressed={flipV} onClick={() => setFlipV(!flipV)}><FlipVertical size={16} /> Vertical</button>
      </div>
      <DownloadLink src={result?.src} filename={`rotated-${file.name.replace(/\.[^.]+$/, "")}.png`}>Download PNG</DownloadLink>
    </Workspace>
  );
}
