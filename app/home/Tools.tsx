"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Crop,
  FileType,
  Layers,
  Maximize2,
  Menu,
  Minimize2,
  RotateCw,
  ScanLine,
  Type,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Poster } from "./Showcase";
import styles from "./home.module.css";

export const tools = [
  {
    name: "Text Behind Image",
    href: "/editor",
    sample: "style",
    category: "Text effects",
    icon: Layers,
    description: "Use AI to separate your subject and tuck text behind it.",
    preview: <Poster name="style" />,
  },
  {
    name: "Text Inside Image",
    href: "/editor/text-inside",
    sample: "wave",
    category: "Text effects",
    icon: Type,
    description: "Fill letters with a photo and choose a separate background.",
    preview: <div className={styles.wave}><span>Wave</span></div>,
  },
  {
    name: "Remove Background",
    href: "/tools/remove-background",
    sample: "sneaker",
    category: "Image editing",
    icon: ScanLine,
    description: "Isolate a person or product with AI and save a transparent cutout.",
    preview: (
      <div className={styles.cutout}>
        <Image src="/home/sneaker.webp" alt="" fill unoptimized />
      </div>
    ),
  },
  {
    name: "Crop Image",
    href: "/tools/crop",
    sample: "coast",
    category: "Image editing",
    icon: Crop,
    description: "Frame your shot freely or pick a square, portrait, or landscape crop.",
    preview: (
      <>
        <Image src="/home/coast.webp" alt="" fill unoptimized className="object-cover" />
        <div className={styles.cropFrame} />
      </>
    ),
  },
  {
    name: "Resize Image",
    href: "/tools/resize",
    sample: "peak",
    category: "Image editing",
    icon: Maximize2,
    description: "Set exact pixel dimensions or use an Instagram or YouTube preset.",
    preview: (
      <div className={styles.resize}>
        <Image src="/home/peak.webp" alt="" fill unoptimized />
        <span>1280 × 720</span>
      </div>
    ),
  },
  {
    name: "Rotate & Flip",
    href: "/tools/rotate",
    sample: "drive",
    category: "Image editing",
    icon: RotateCw,
    description: "Straighten by a single degree, turn 90°, or flip in either direction.",
    preview: (
      <div className={styles.rotate}>
        <Image src="/home/drive.webp" alt="" fill unoptimized />
        <RotateCw />
      </div>
    ),
  },
  {
    name: "Compress Image",
    href: "/tools/compress",
    sample: "beach",
    category: "Optimize",
    icon: Minimize2,
    description: "Adjust JPEG quality and compare file sizes before you download.",
    preview: (
      <>
        <Image src="/home/beach.webp" alt="" fill unoptimized className="object-cover" />
        <div className={styles.compression}>2.4 MB <ArrowRight size={16} /> 480 KB</div>
      </>
    ),
  },
  {
    name: "Convert Format",
    href: "/tools/convert",
    sample: "citrus",
    category: "Optimize",
    icon: FileType,
    description: "Switch between JPG, PNG, WebP, and AVIF where supported.",
    preview: (
      <>
        <Image src="/home/citrus.webp" alt="" fill unoptimized className="object-cover" />
        <div className={styles.formats}><span>PNG</span><ArrowRight /><span>JPG</span></div>
      </>
    ),
  },
];

export function HomeLink({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" aria-label="TextBehind home" className="inline-flex items-center gap-2.5 text-[21px] font-bold tracking-[-0.055em]">
      <span className={styles.mark} aria-hidden="true">T</span>
      {!compact && "TextBehind"}
    </Link>
  );
}

export function ToolCards({ items }: { items: typeof tools }) {
  return (
    <div className={styles.grid}>
      {items.map(({ href, name, description, preview }) => (
        <Link key={href} href={href} prefetch={false} className={styles.card}>
          <div className={styles.art} aria-hidden="true">{preview}</div>
          <h3>{name}<ArrowUpRight size={19} /></h3>
          <p>{description}</p>
        </Link>
      ))}
    </div>
  );
}

const categories = ["All tools", ...new Set(tools.map((tool) => tool.category))];

export function ToolMenu({ mobile = false }: { mobile?: boolean }) {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        className={mobile ? "grid size-10 place-items-center md:hidden" : "flex items-center gap-1.5"}
        aria-label={mobile ? "Navigation menu" : undefined}
      >
        {mobile ? <Menu size={22} /> : <>Tools <ChevronDown size={15} /></>}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-60 rounded-2xl border-neutral-200 bg-white p-2 font-sans text-neutral-900 shadow-xl"
        align={mobile ? "end" : "start"}
        sideOffset={12}
      >
        {tools.map(({ href, icon: Icon, name }) => (
          <DropdownMenuItem key={href} asChild className={styles.menuItem}>
            <Link href={href} prefetch={false}><Icon />{name}</Link>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="bg-neutral-200" />
        <DropdownMenuItem asChild className={styles.menuItem}>
          <Link href="/#tools">View all tools <ArrowRight /></Link>
        </DropdownMenuItem>
        {mobile && (
          <>
            <DropdownMenuItem asChild className={styles.menuItem}><Link href="/#features">How it works</Link></DropdownMenuItem>
            <DropdownMenuItem asChild className={styles.menuItem}><Link href="/#faq">FAQ</Link></DropdownMenuItem>
            <DropdownMenuItem asChild className={styles.menuItem}><Link href="/blog">Blog</Link></DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function ToolDirectory() {
  const [active, setActive] = useState(categories[0]);
  const visibleTools = tools.filter((tool) => active === categories[0] || tool.category === active);

  return (
    <section id="tools" aria-labelledby="tools-heading" className={styles.tools}>
      <div className={styles.toolBar}>
        <h2 id="tools-heading">Explore tools</h2>
        <div role="group" aria-label="Filter tools" className={styles.filters}>
          {categories.map((category) => (
            <button key={category} aria-pressed={active === category} onClick={() => setActive(category)}>
              {category}
            </button>
          ))}
        </div>
      </div>
      <p className="sr-only" role="status">{visibleTools.length} tools shown</p>
      <ToolCards items={visibleTools} />
    </section>
  );
}
