"use client";

import dynamic from "next/dynamic";
import { TextInsideSidebar } from "@/components/TextInsideSidebar";
import { TextInsideMobileToolbar } from "@/components/TextInsideMobileToolbar";
import { useTextInsideStore } from "@/lib/text-inside-store";
import { EditorFrame } from "@/app/editor/EditorFrame";

const TextInsideCanvas = dynamic(
  () => import("@/components/TextInsideCanvas").then((module) => module.TextInsideCanvas),
  {
    ssr: false,
    loading: () => <p role="status" className="grid h-full place-items-center text-sm">Loading canvas…</p>,
  },
);

export default function TextInsideEditorPage() {
  const { backgroundImage, setBackgroundImage, undo, redo } = useTextInsideStore();

  return (
    <EditorFrame
      inside
      ready={Boolean(backgroundImage)}
      onSelect={({ image }) => setBackgroundImage(image.src)}
      undo={undo}
      redo={redo}
      sidebar={<TextInsideSidebar />}
      toolbar={<TextInsideMobileToolbar />}
    >
      <TextInsideCanvas />
    </EditorFrame>
  );
}
