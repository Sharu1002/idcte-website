"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion, type Variants } from "motion/react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";
import type { GridPhoto } from "./PhotoGrid";

// Faces in standing group shots sit above centre; same default as PhotoGrid.
const DEFAULT_FOCUS = "center 42%";

// One feature photo (2×2) plus four singles fills two rows of the 4-column
// desktop grid exactly, and the same five tiles fill the 2-column layout below.
const TILE_COUNT = 5;

const tileVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const SPRING = { type: "spring" as const, stiffness: 110, damping: 18, mass: 0.7 };

export default function MeetingsMosaic({
  photos,
  locale,
}: {
  /** Every gallery photo: the first five are tiled, the viewer pages through all. */
  photos: GridPhoto[];
  locale: Locale;
}) {
  const reduceMotion = useReducedMotion();
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const tiles = photos.slice(0, TILE_COUNT);
  const hidden = photos.length - tiles.length;

  const open = (index: number, trigger: HTMLElement) => {
    lastTrigger.current = trigger;
    setOpenIndex(index);
  };

  const close = useCallback(() => setOpenIndex(null), []);

  const step = useCallback(
    (delta: number) =>
      setOpenIndex((i) => (i === null ? i : (i + delta + photos.length) % photos.length)),
    [photos.length],
  );

  // Native <dialog> gives us the top layer, focus containment and Esc for free.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openIndex !== null && !dialog.open) {
      dialog.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (openIndex === null && dialog.open) {
      dialog.close();
    }
  }, [openIndex]);

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex, step]);

  const onDialogClose = () => {
    document.documentElement.style.overflow = "";
    setOpenIndex(null);
    lastTrigger.current?.focus();
  };

  const current = openIndex === null ? null : photos[openIndex];

  return (
    <>
      {/* The entry animation ships from the server as opacity:0, so without
          JavaScript the photographs would never appear. */}
      <noscript>
        <style>{`.meetings-mosaic > * { opacity: 1 !important; transform: none !important; }`}</style>
      </noscript>

      <motion.ul
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        transition={{ staggerChildren: 0.08, delayChildren: 0.05 }}
        className="meetings-mosaic grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[210px] lg:auto-rows-[240px] lg:grid-cols-4 lg:gap-4"
      >
        {tiles.map((photo, index) => {
          const feature = index === 0;
          const showMore = hidden > 0 && index === tiles.length - 1;
          return (
            <motion.li
              key={photo.src}
              variants={reduceMotion ? undefined : tileVariants}
              transition={SPRING}
              className={feature ? "col-span-2 row-span-2" : undefined}
            >
              <button
                type="button"
                onClick={(e) => open(index, e.currentTarget)}
                aria-label={photo.caption}
                className="group relative block h-full w-full overflow-hidden rounded-2xl bg-slate-200 text-left shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/60"
              >
                <Image
                  src={photo.src}
                  alt={photo.alt ?? photo.caption}
                  fill
                  sizes={
                    feature
                      ? "(min-width: 1024px) 50vw, 100vw"
                      : "(min-width: 1024px) 25vw, 50vw"
                  }
                  style={{ objectPosition: photo.focus ?? DEFAULT_FOCUS }}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                />

                {showMore ? (
                  <span className="absolute inset-0 flex flex-col items-center justify-center bg-brand-900/70 text-white transition-colors duration-300 group-hover:bg-brand-900/80">
                    <span className="font-display text-5xl leading-none">+{hidden}</span>
                    <span className="mt-2 text-xs font-semibold uppercase tracking-wider text-white/85">
                      {t(locale, "more_photos")}
                    </span>
                  </span>
                ) : (
                  <>
                    <span className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                    <span className="absolute right-3 top-3 hidden rounded-full bg-black/40 p-2 text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100 sm:block">
                      <Expand className="h-4 w-4" aria-hidden />
                    </span>
                    <span
                      className={`absolute inset-x-0 bottom-0 p-3 text-white sm:p-4 ${
                        feature ? "lg:p-6" : ""
                      }`}
                    >
                      <span
                        className={`line-clamp-2 font-medium leading-snug ${
                          feature ? "text-base sm:text-xl" : "hidden text-sm sm:block"
                        }`}
                      >
                        {photo.caption}
                      </span>
                    </span>
                  </>
                )}
              </button>
            </motion.li>
          );
        })}
      </motion.ul>

      <dialog
        ref={dialogRef}
        onClose={onDialogClose}
        onClick={(e) => {
          // A click on the backdrop area (the dialog itself) closes it.
          if (e.target === e.currentTarget) close();
        }}
        aria-label={current?.caption}
        className="m-0 h-dvh max-h-none w-screen max-w-none bg-black/95 p-0 text-white backdrop:bg-black/80"
      >
        {current && openIndex !== null && (
          <div
            className="flex h-full flex-col"
            onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const dx = e.changedTouches[0].clientX - touchStartX.current;
              if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
              touchStartX.current = null;
            }}
          >
            <div className="flex items-center justify-between px-4 py-3 sm:px-6">
              <span className="text-sm tabular-nums text-white/70">
                {openIndex + 1} / {photos.length}
              </span>
              <button
                type="button"
                autoFocus
                onClick={close}
                aria-label={t(locale, "close")}
                className="rounded-full p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                <X className="h-6 w-6" aria-hidden />
              </button>
            </div>

            <div
              className="relative min-h-0 flex-1"
              onClick={(e) => {
                if (e.target === e.currentTarget) close();
              }}
            >
              <Image
                key={current.src}
                src={current.src}
                alt={current.alt ?? current.caption}
                fill
                sizes="100vw"
                className="object-contain px-2 sm:px-20"
                loading="eager"
              />
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label={t(locale, "previous_photo")}
                    className="absolute left-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-3 text-white backdrop-blur transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:block sm:left-4"
                  >
                    <ChevronLeft className="h-6 w-6" aria-hidden />
                  </button>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label={t(locale, "next_photo")}
                    className="absolute right-2 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/10 p-3 text-white backdrop-blur transition-colors hover:bg-white/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-white sm:block sm:right-4"
                  >
                    <ChevronRight className="h-6 w-6" aria-hidden />
                  </button>
                </>
              )}
            </div>

            <div className="mx-auto w-full max-w-4xl px-4 pb-4 pt-4 text-center sm:px-6">
              <p className="text-base leading-relaxed text-white/90 sm:text-lg">{current.caption}</p>

              {/* Thumbnail strip for jumping straight to a photo. */}
              <div className="mt-4 hidden justify-center gap-2 overflow-x-auto pb-1 sm:flex">
                {photos.map((photo, index) => (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => setOpenIndex(index)}
                    aria-label={photo.caption}
                    aria-current={index === openIndex}
                    className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-md transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      index === openIndex
                        ? "opacity-100 ring-2 ring-brand-400"
                        : "opacity-45 hover:opacity-80"
                    }`}
                  >
                    <Image
                      src={photo.src}
                      alt=""
                      fill
                      sizes="64px"
                      style={{ objectPosition: photo.focus ?? DEFAULT_FOCUS }}
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
