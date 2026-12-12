"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, RotateCcw } from "lucide-react";
import { useSharedImage } from "@/components/SharedImageContext";
import { useTheme } from "@/components/ThemeProvider";
import ToolsNavbar from "@/components/ToolsNavbar";
import { PhotoPicker } from "@/app/home/UploadButton";
import { ToolCards, tools } from "@/app/home/Tools";
import home from "@/app/home/home.module.css";
import styles from "./tools.module.css";

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { theme } = useTheme();
  const { photo, setPhoto } = useSharedImage();
  const tool = tools.find(({ href }) => href === path);
  if (!tool) return children;

  const [action, ...object] = tool.name.split(" ");
  const title = <><em>{action}</em> {object.join(" ")}</>;
  const related = tools.filter((item) => item !== tool).slice(0, 4);

  return (
    <div className={`${home.home} ${styles.tools} ${theme}`}>
      <ToolsNavbar />
      <main className={home.wrap}>
        {photo ? (
          <section className={styles.workspace} key={photo.image.src}>
            <div className={styles.titleRow}>
              <h1>{title}</h1>
              <button onClick={() => setPhoto(null)}><RotateCcw size={16} /> Reset</button>
            </div>
            {children}
          </section>
        ) : (
          <section className={`${home.hero} ${styles.start}`}>
            <div>
              <h1>{title}</h1>
              <p className={home.intro}>{tool.description}</p>
              <div className={home.actions}>
                <PhotoPicker sample={tool.sample} onSelect={setPhoto} />
              </div>
              <p className={styles.fileNote}>JPG, PNG, WebP{path === "/tools/convert" && ", GIF, SVG and supported HEIC files"}</p>
            </div>
            <div aria-hidden="true" className={home.art}>{tool.preview}</div>
          </section>
        )}

        <section className={styles.related}>
          <div className={styles.titleRow}>
            <h2>More tools</h2>
            <Link href="/#tools">All tools <ArrowRight size={16} /></Link>
          </div>
          <ToolCards items={related} />
        </section>
      </main>
    </div>
  );
}
