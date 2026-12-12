"use client";

import Image from "next/image";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./home.module.css";

const posters = {
  explore: { word: "Explore", subject: "a hiker overlooking a mountain range" },
  style: { word: "Bold", subject: "a woman wearing sunglasses and a red jacket" },
  citrus: { word: "Zest", subject: "fresh oranges against a lilac background" },
};

const slides = ["explore", "style", "citrus"] as const;

type PosterProps = {
  name: keyof typeof posters;
  original?: boolean;
  priority?: boolean;
};

export function Poster({ name, original, priority }: PosterProps) {
  return (
    <div className={styles.poster} aria-hidden="true">
      <Image
        src={`/home/${name}.webp`}
        alt=""
        fill
        unoptimized
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
      />
      <div
        className={styles.lettering}
        style={{ maskImage: `url(/home/${name}-mask.png)`, opacity: original ? 0 : 1 }}
      >
        <span className={styles[name]}>{posters[name].word}</span>
      </div>
    </div>
  );
}

export function Showcase() {
  const [index, setIndex] = useState(0);
  const [original, setOriginal] = useState(false);
  const name = slides[index];
  const { word, subject } = posters[name];

  function changeSlide(direction: number) {
    setIndex((current) => (current + direction + slides.length) % slides.length);
    setOriginal(false);
  }

  return (
    <div className={styles.showcase} role="region" aria-label="Text behind image examples" aria-roledescription="carousel">
      <Poster name={name} original={original} priority />
      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {index + 1} of {slides.length}. {original ? "Original photo of" : `“${word}” behind`} {subject}.
      </p>
      <div className={styles.controls}>
        <div role="group" aria-label="Compare the photo" className={styles.compare}>
          <button aria-pressed={original} onClick={() => setOriginal(true)}>Before</button>
          <button aria-pressed={!original} onClick={() => setOriginal(false)}>After</button>
        </div>
        <div className="flex gap-2">
          <button aria-label="Previous example" onClick={() => changeSlide(-1)}><ChevronLeft size={20} /></button>
          <button aria-label="Next example" onClick={() => changeSlide(1)}><ChevronRight size={20} /></button>
        </div>
      </div>
    </div>
  );
}
