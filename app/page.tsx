import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, Download, ImagePlus, Layers, Plus } from "lucide-react";
import { HomeLink, ToolDirectory, ToolMenu } from "./home/Tools";
import { Showcase } from "./home/Showcase";
import { UploadButton } from "./home/UploadButton";
import styles from "./home/home.module.css";

const steps = [
  {
    icon: ImagePlus,
    title: "Choose a photo",
    description: "Start with a clear subject, like a person or a product. AI separates it from the background in your browser.",
  },
  {
    icon: Layers,
    title: "Place your text",
    description: "Add a text layer and drag it behind your subject. Adjust the font, color, and spacing until the words are easy to read.",
  },
  {
    icon: Download,
    title: "Download your design",
    description: "Use Export to save a PNG. Need a smaller file? Open Compress Image to compare file sizes before you save.",
  },
];

const questions = [
  {
    question: "What’s the difference between Text Behind Image and Text Inside Image?",
    answer: "Text Behind Image puts words between your subject and the background. Text Inside Image fills the letters themselves with a photo, so you can show a landscape or texture through the words.",
  },
  {
    question: "Is there a fee or a watermark?",
    answer: "All eight tools are free to use. You can edit and download your images without an account or a watermark.",
  },
  {
    question: "Which images work best?",
    answer: "Try a JPG, PNG, or WebP photo with a clear outline around your subject. Leave some open space beside the subject so the words stay readable.",
  },
  {
    question: "Where are my photos processed?",
    answer: "Your photos are processed on your device in your browser. The first time you use an AI tool, your browser downloads the model that separates the subject from the background.",
  },
];

export default function LandingPage() {
  return (
    <div className={styles.home}>
      <header className="border-b border-black/[0.07]">
        <div className={`${styles.wrap} flex h-[68px] items-center justify-between md:h-20`}>
          <HomeLink />
          <nav aria-label="Main" className="hidden items-center gap-8 text-[15px] font-medium md:flex">
            <ToolMenu />
            <a href="#features">How it works</a>
            <a href="#faq">FAQ</a>
            <Link href="/blog">Blog</Link>
          </nav>
          <div className="flex items-center gap-1.5 sm:gap-3">
            <Link href="/editor" className={styles.editorLink}>
              Open editor <ArrowUpRight size={17} />
            </Link>
            <ToolMenu mobile />
          </div>
        </div>
      </header>

      <main className={styles.wrap}>
        <section className={styles.hero} id="showcase" aria-labelledby="hero-heading">
          <div>
            <h1 id="hero-heading">
              Put text <em>behind</em>
              <br />
              your subject.
            </h1>
            <p className={styles.intro}>
              Layer text behind people and objects with AI. Create posters, thumbnails, and social posts right in your browser.
            </p>
            <div className={styles.actions}>
              <UploadButton />
              <a href="#tools">Explore tools <ArrowDown size={18} /></a>
            </div>
            <ul className={styles.benefits}>
              {["Free to use", "No sign-up", "No watermark"].map((benefit) => (
                <li key={benefit}><Check size={16} strokeWidth={2.6} />{benefit}</li>
              ))}
            </ul>
          </div>
          <Showcase />
        </section>

        <ToolDirectory />

        <section id="features" className={styles.guide} aria-labelledby="guide-heading">
          <h2 id="guide-heading">How it works</h2>
          <div className="mt-8 grid gap-7 md:grid-cols-3 md:gap-12">
            {steps.map(({ icon: Icon, title, description }) => (
              <div key={title}>
                <Icon className="mb-4 text-[#e74516]" size={28} strokeWidth={1.8} />
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="faq" className={styles.faq} aria-labelledby="faq-heading">
          <h2 id="faq-heading">Frequently asked questions</h2>
          <div>
            {questions.map(({ question, answer }) => (
              <details key={question} className="group border-b border-black/10">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 font-semibold tracking-tight sm:text-lg">
                  {question}
                  <Plus className="shrink-0 group-open:rotate-45 motion-safe:transition-transform" size={21} />
                </summary>
                <p className="max-w-2xl pb-5 pr-6 leading-relaxed text-neutral-600">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-black/10">
        <div className={`${styles.wrap} flex flex-wrap items-center justify-between gap-5 py-9`}>
          <HomeLink />
          <nav aria-label="Footer" className="flex gap-6 text-sm font-medium text-neutral-600">
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/blog">Blog</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

