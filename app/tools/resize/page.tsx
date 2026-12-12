"use client";

import { useCallback, useState } from "react";
import { Lock, Unlock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToolPhoto } from "@/components/SharedImageContext";
import { DownloadLink, Preview, useCanvasPreview, Workspace } from "../Workspace";
import styles from "../tools.module.css";

const presets = [
  { name: "Instagram", w: 1080, h: 1080 },
  { name: "YouTube", w: 1280, h: 720 },
  { name: "Twitter", w: 1200, h: 675 },
];

export default function ResizeImagePage() {
  const { image } = useToolPhoto();
  const [width, setWidth] = useState(image.naturalWidth);
  const [height, setHeight] = useState(image.naturalHeight);
  const [locked, setLocked] = useState(true);
  const ratio = image.naturalWidth / image.naturalHeight;
  const valid = Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0;

  const resize = useCallback((canvas: HTMLCanvasElement, source: HTMLImageElement) => {
    if (!valid) throw new Error("Invalid dimensions");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")!.drawImage(source, 0, 0, width, height);
  }, [width, height, valid]);
  const { result, error } = useCanvasPreview(resize);

  return (
    <Workspace preview={<Preview src={result?.src} label={`Preview · ${width} × ${height} px`} error={error} />}>
      <div>
        <h2>Dimensions</h2>
        <p className="mt-2">Original · {image.naturalWidth} × {image.naturalHeight} px</p>
      </div>
      <div className={styles.row}>
        <label>Width
          <Input type="number" min="1" value={width || ""} onChange={(event) => {
            const next = Number(event.target.value);
            setWidth(next);
            if (locked) setHeight(Math.round(next / ratio));
          }} />
        </label>
        <button aria-label="Lock aspect ratio" aria-pressed={locked} onClick={() => setLocked(!locked)}>
          {locked ? <Lock size={16} /> : <Unlock size={16} />}
        </button>
        <label>Height
          <Input type="number" min="1" value={height || ""} onChange={(event) => {
            const next = Number(event.target.value);
            setHeight(next);
            if (locked) setWidth(Math.round(next * ratio));
          }} />
        </label>
      </div>
      <div className="grid gap-2">
        {presets.map(({ name, w, h }) => (
          <button key={name} aria-pressed={width === w && height === h} onClick={() => {
            setWidth(w);
            setHeight(h);
            setLocked(false);
          }}>
            {name} <span className="ml-auto">{w} × {h}</span>
          </button>
        ))}
      </div>
      <DownloadLink src={result?.src} filename={`resized-${width}x${height}.png`}>Download PNG</DownloadLink>
    </Workspace>
  );
}
