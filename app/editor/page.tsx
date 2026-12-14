"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { ToolSidebar } from "@/components/ToolSidebar";
import { MobileToolbar } from "@/components/MobileToolbar";
import { useEditorStore } from "@/lib/store";
import { EditorFrame } from "@/app/editor/EditorFrame";

const CanvasWorkspace = dynamic(
  () => import("@/components/CanvasWorkspace").then((module) => module.CanvasWorkspace),
  {
    ssr: false,
    loading: () => <p role="status" className="grid h-full place-items-center text-sm">Loading canvas…</p>,
  },
);

export default function EditorPage() {
  const { image, isProcessing, loadImage, undo, redo } = useEditorStore();
  const [panelHeight, setPanelHeight] = useState(0);

  return (
    <EditorFrame
      ready={Boolean(image)}
      processing={isProcessing}
      onSelect={({ image, file }) => {
        URL.revokeObjectURL(image.src);
        void loadImage(file);
      }}
      undo={undo}
      redo={redo}
      sidebar={<ToolSidebar />}
      toolbar={<MobileToolbar onPanelHeightChange={setPanelHeight} />}
    >
      <CanvasWorkspace panelHeight={panelHeight} />
    </EditorFrame>
  );
}
