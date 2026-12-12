"use client";

import Link from "next/link";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import { HomeLink, ToolMenu } from "@/app/home/Tools";
import { useTheme } from "./ThemeProvider";
import home from "@/app/home/home.module.css";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      aria-label={dark ? "Use light theme" : "Use dark theme"}
      className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-neutral-400/15"
      onClick={toggleTheme}
    >
      {dark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export default function ToolsNavbar() {
  return (
    <header className="border-b border-neutral-500/15">
      <div className={`${home.wrap} flex h-[68px] items-center justify-between md:h-20`}>
        <HomeLink />
        <nav aria-label="Main" className="hidden items-center gap-7 text-[15px] font-medium lg:flex">
          <ToolMenu />
          <Link href="/#features">How it works</Link>
          <Link href="/#faq">FAQ</Link>
          <Link href="/blog">Blog</Link>
        </nav>
        <div className="flex items-center gap-2 sm:gap-4">
          <div className="hidden md:block lg:hidden"><ToolMenu /></div>
          <ThemeToggle />
          <Link href="/editor" className={`${home.editorLink} max-sm:!hidden`}>
            Open editor <ArrowUpRight size={17} />
          </Link>
          <ToolMenu mobile />
        </div>
      </div>
    </header>
  );
}
