"use client";

import { Download, LoaderCircle, Redo2, Undo2 } from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ToolsNavbar";
import { TourGuide } from "@/components/TourGuide";
import { HomeLink, ToolMenu, tools } from "@/app/home/Tools";
import { PhotoPicker } from "@/app/home/UploadButton";
import type { ToolPhoto } from "@/components/SharedImageContext";
import home from "@/app/home/home.module.css";
import styles from "./editor.module.css";

interface EditorFrameProps {
  inside?: boolean;
  ready: boolean;
  processing?: boolean;
  onSelect: (photo: ToolPhoto) => void;
  undo: () => void;
  redo: () => void;
  sidebar: React.ReactNode;
  toolbar: React.ReactNode;
  children: React.ReactNode;
}

export function EditorFrame({
  inside, ready, processing, onSelect, undo, redo, sidebar, toolbar, children,
}: EditorFrameProps) {
  const { theme } = useTheme();
  const tool = tools.find(({ href }) => href === (inside ? "/editor/text-inside" : "/editor"))!;

  function exportPhoto() {
    (window as Window & { exportCanvas?: () => void }).exportCanvas?.();
  }

  return (
    <div className={`${styles.editor} ${theme}`}>
      <header className={styles.header}>
        <div className="hidden items-center gap-9 md:flex">
          <HomeLink />
          <ToolMenu />
        </div>
        <div className="flex items-center gap-1.5 md:hidden">
          <HomeLink compact />
          <ToolMenu mobile />
          <button aria-label="Undo" onClick={undo}><Undo2 size={18} /></button>
          <button aria-label="Redo" onClick={redo}><Redo2 size={18} /></button>
        </div>
        <div className="flex items-center gap-2 sm:gap-4">
          {!inside && <div className="hidden md:block"><TourGuide /></div>}
          <ThemeToggle />
          <button className={styles.export} onClick={exportPhoto} disabled={!ready || processing}>
            <Download size={17} /> Export
          </button>
        </div>
      </header>
      <main className="flex min-h-0 flex-1">
        {sidebar}
        <div className={styles.workspace}>
          {ready ? children : (
            <section className={styles.empty}>
              <div className={styles.welcome}>
                <div className={home.art} aria-hidden="true">{tool.preview}</div>
                <h2>Text <em>{inside ? "inside" : "behind"}</em> image</h2>
                <p>{inside
                  ? "Choose a background, then use Text Fill Image to fill the letters with a second photo."
                  : "Choose a photo with a clear subject. AI will separate it so you can place text behind it."}</p>
                <div className={home.actions}>
                  <PhotoPicker sample={tool.sample} onSelect={onSelect} label={inside ? "Upload background" : "Upload image"} />
                </div>
              </div>
            </section>
          )}
          {processing && (
            <div role="status" className={styles.progress}>
              <LoaderCircle size={18} className="animate-spin" /> Separating subject…
            </div>
          )}
        </div>
        {toolbar}
      </main>
    </div>
  );
}
