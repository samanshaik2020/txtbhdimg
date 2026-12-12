"use client";

import { useEffect, useState } from "react";
import { useToolPhoto } from "@/components/SharedImageContext";
import { DownloadLink, Preview, Workspace } from "../Workspace";
import styles from "../tools.module.css";

export default function RemoveBackgroundPage() {
  const { file, image } = useToolPhoto();
  const [result, setResult] = useState<string>();
  const [progress, setProgress] = useState(0);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let url: string | undefined;
    async function processImage() {
      try {
        const { removeBackground } = await import("@imgly/background-removal");
        if (cancelled) return;
        const blob = await removeBackground(file, {
          progress: (_, current, total) => {
            if (!cancelled && total) setProgress(Math.round((current / total) * 100));
          },
        });
        if (cancelled) return;
        url = URL.createObjectURL(blob);
        setResult(url);
      } catch {
        if (!cancelled) setFailed(true);
      }
    }
    void processImage();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file, attempt]);

  return (
    <Workspace preview={
      <>
        <Preview src={image.src} label="Original" />
        <Preview src={result} label="Transparent PNG">
          {failed ? "Couldn’t separate the subject." : `Processing… ${progress}%`}
        </Preview>
      </>
    }>
      <h2>Background removal</h2>
      <p>{result ? "The checkerboard shows the transparent areas of your image." :
        "The first image can take a little longer while your browser loads the AI model."}</p>
      {failed && (
        <button className={styles.apply} onClick={() => {
          setFailed(false);
          setProgress(0);
          setAttempt(attempt + 1);
        }}>Try again</button>
      )}
      <DownloadLink src={result} filename={`no-bg-${file.name.replace(/\.[^.]+$/, "")}.png`}>Download PNG</DownloadLink>
    </Workspace>
  );
}
