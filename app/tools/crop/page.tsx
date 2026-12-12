"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent } from "react";
import { Crop } from "lucide-react";
import { useToolPhoto } from "@/components/SharedImageContext";
import { DownloadLink, Workspace } from "../Workspace";
import styles from "../tools.module.css";

const handles = {
  nw: "-left-2 -top-2 cursor-nwse-resize",
  ne: "-right-2 -top-2 cursor-nesw-resize",
  se: "-right-2 -bottom-2 cursor-nwse-resize",
  sw: "-left-2 -bottom-2 cursor-nesw-resize",
  n: "left-1/2 -translate-x-1/2 -top-2 cursor-ns-resize",
  s: "left-1/2 -translate-x-1/2 -bottom-2 cursor-ns-resize",
  w: "top-1/2 -translate-y-1/2 -left-2 cursor-ew-resize",
  e: "top-1/2 -translate-y-1/2 -right-2 cursor-ew-resize",
};

const presets = [
  { name: "Free", ratio: null },
  { name: "1:1", ratio: 1 },
  { name: "4:3", ratio: 4 / 3 },
  { name: "16:9", ratio: 16 / 9 },
  { name: "9:16", ratio: 9 / 16 },
];

type Area = { x: number; y: number; width: number; height: number };

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(value, max));
}

export default function CropImagePage() {
  const { image, file } = useToolPhoto();
  const { naturalWidth: width, naturalHeight: height } = image;
  const frame = useRef<HTMLDivElement>(null);
  const drag = useRef<{ handle: string; x: number; y: number; start: Area } | null>(null);
  const [cropped, setCropped] = useState<string>();
  const [preset, setPreset] = useState("Free");
  const [area, setArea] = useState({ x: width * 0.1, y: height * 0.1, width: width * 0.8, height: height * 0.8 });

  function applyRatio(name: string, ratio: number | null) {
    setPreset(name);
    setCropped(undefined);
    if (!ratio) return;
    const w = Math.min(width, height * ratio) * 0.9;
    const h = w / ratio;
    setArea({ x: (width - w) / 2, y: (height - h) / 2, width: w, height: h });
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>, handle: string) {
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { handle, x: event.clientX, y: event.clientY, start: area };
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !frame.current) return;
    const { handle, x, y, start } = drag.current;
    // Keep selection coordinates in original pixels across viewport changes.
    const dx = (event.clientX - x) * width / frame.current.clientWidth;
    const dy = (event.clientY - y) * height / frame.current.clientHeight;
    setCropped(undefined);
    if (handle === "move") {
      setArea({
        ...start,
        x: clamp(start.x + dx, 0, width - start.width),
        y: clamp(start.y + dy, 0, height - start.height),
      });
      return;
    }
    setPreset("Free");
    const minSize = Math.min(start.width, start.height, 30 * width / frame.current.clientWidth);
    let left = start.x;
    let top = start.y;
    let right = left + start.width;
    let bottom = top + start.height;
    if (handle.includes("w")) left = clamp(left + dx, 0, right - minSize);
    if (handle.includes("e")) right = clamp(right + dx, left + minSize, width);
    if (handle.includes("n")) top = clamp(top + dy, 0, bottom - minSize);
    if (handle.includes("s")) bottom = clamp(bottom + dy, top + minSize, height);
    setArea({ x: left, y: top, width: right - left, height: bottom - top });
  }

  function cropImage() {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(area.width));
    canvas.height = Math.max(1, Math.round(area.height));
    canvas.getContext("2d")!.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
    setCropped(canvas.toDataURL("image/png"));
  }

  return (
    <Workspace preview={
      <div className={styles.cropStage}>
        <div className="relative select-none" ref={frame} onPointerMove={move} onLostPointerCapture={() => { drag.current = null; }}>
          <Image unoptimized src={image.src} width={width} height={height} alt="Crop" draggable={false} />
          <div
            className="absolute cursor-move border-2 border-white shadow-[0_0_0_100vmax_#0008]"
            style={{ left: `${area.x / width * 100}%`, top: `${area.y / height * 100}%`,
              width: `${area.width / width * 100}%`, height: `${area.height / height * 100}%` }}
            onPointerDown={(event) => beginDrag(event, "move")}
          >
            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
              {Array.from({ length: 9 }, (_, i) => <div key={i} className="border border-white/30" />)}
            </div>
            {Object.entries(handles).map(([direction, classes]) => (
              <div key={direction} className={`absolute size-4 rounded-sm bg-white shadow-md ${classes}`}
                onPointerDown={(event) => beginDrag(event, direction)} />
            ))}
          </div>
        </div>
      </div>
    }>
      <h2>Aspect ratio</h2>
      <div className={styles.row}>
        {presets.map(({ name, ratio }) => (
          <button key={name} aria-pressed={preset === name} onClick={() => applyRatio(name, ratio)}>{name}</button>
        ))}
      </div>
      <p>Selection · {Math.round(area.width)} × {Math.round(area.height)} px</p>
      <button className={styles.apply} onClick={cropImage}><Crop size={18} /> Crop</button>
      {cropped && (
        <>
          <Image unoptimized src={cropped} width={Math.round(area.width)} height={Math.round(area.height)} alt="Cropped" className="max-h-32 w-full object-contain" />
          <DownloadLink src={cropped} filename={`cropped-${file.name.replace(/\.[^.]+$/, "")}.png`}>Download PNG</DownloadLink>
        </>
      )}
    </Workspace>
  );
}
