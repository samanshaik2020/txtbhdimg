"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

export type ToolPhoto = { image: HTMLImageElement; file: File };

interface SharedImageContextType {
  photo: ToolPhoto | null;
  setPhoto: (photo: ToolPhoto | null) => void;
}

const SharedImageContext = createContext<SharedImageContextType | null>(null);

export function SharedImageProvider({ children }: { children: ReactNode }) {
  const [photo, setPhoto] = useState<ToolPhoto | null>(null);
  const current = useRef<ToolPhoto | null>(null);

  function replacePhoto(next: ToolPhoto | null) {
    if (current.current) URL.revokeObjectURL(current.current.image.src);
    current.current = next;
    setPhoto(next);
    if (next) sessionStorage.setItem("sharedToolImage", next.image.src);
    else sessionStorage.removeItem("sharedToolImage");
  }

  useEffect(() => {
    // Older sessions may contain either a data URL or an expired object URL.
    const url = sessionStorage.getItem("sharedToolImage");
    if (!url || !/^(blob:|data:image\/)/.test(url)) return;
    const controller = new AbortController();
    const { signal } = controller;
    async function restore(src: string) {
      try {
        const response = await fetch(src, { signal });
        const blob = await response.blob();
        const image = new Image();
        image.src = src;
        await image.decode();
        if (signal.aborted || current.current) return;
        replacePhoto({ image, file: new File([blob], "image", { type: blob.type }) });
      } catch {
        if (!signal.aborted && !current.current) sessionStorage.removeItem("sharedToolImage");
      }
    }
    void restore(url);
    return () => controller.abort();
  }, []);

  return (
    <SharedImageContext.Provider value={{ photo, setPhoto: replacePhoto }}>
      {children}
    </SharedImageContext.Provider>
  );
}

export function useSharedImage() {
  const context = useContext(SharedImageContext);
  if (!context) throw new Error("useSharedImage requires SharedImageProvider");
  return context;
}

export function useToolPhoto() {
  const { photo } = useSharedImage();
  if (!photo) throw new Error("Upload a photo to open this tool");
  return photo;
}
