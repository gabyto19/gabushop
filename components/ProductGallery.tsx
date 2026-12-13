"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";

const ZOOM = 2.5;
const hideScrollbar = "[scrollbar-width:none] [&::-webkit-scrollbar]:hidden";
const roundButton = "flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink disabled:opacity-0";

/** Which slide a horizontal snap strip is showing. */
const slideOf = (el: HTMLElement) => Math.round(el.scrollLeft / Math.max(1, el.clientWidth));

function scrollToSlide(el: HTMLElement | null, index: number, smooth: boolean) {
  el?.scrollTo({ left: index * el.clientWidth, behavior: smooth ? "smooth" : "instant" });
}

/**
 * Product photos: a strip that swipes on touch screens, with arrows and thumbnails,
 * and a full-screen viewer (tap a photo) where a tap zooms in and out.
 */
export function ProductGallery({ photos, alt }: { photos: string[]; alt: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [viewer, setViewer] = useState(false);
  const current = Math.min(index, photos.length - 1); // a photo may have been removed since
  const many = photos.length > 1;

  return (
    <div className="flex flex-col gap-3 md:gap-4">
      <div className="group relative">
        <div
          ref={strip}
          onScroll={(e) => setIndex(slideOf(e.currentTarget))}
          className={`flex snap-x snap-mandatory overflow-x-auto rounded-card ${hideScrollbar}`}
        >
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`${alt} — ${i + 1} / ${photos.length}`}
              onClick={() => setViewer(true)}
              className="w-full shrink-0 cursor-zoom-in snap-center"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={i === 0 ? alt : ""} loading={i === 0 ? "eager" : "lazy"} className="aspect-square w-full bg-surface-low object-cover" />
            </button>
          ))}
        </div>

        <span className="pointer-events-none absolute bottom-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink" aria-hidden="true">
          <ZoomIn size={18} strokeWidth={1.5} />
        </span>
        {many && (
          <>
            <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-surface px-3 py-1.5 text-xs tabular-nums md:hidden">
              {current + 1} / {photos.length}
            </span>
            <button
              type="button"
              aria-label="←"
              disabled={current === 0}
              onClick={() => scrollToSlide(strip.current, current - 1, true)}
              className={`${roundButton} absolute left-3 top-1/2 hidden -translate-y-1/2 md:flex`}
            >
              <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="→"
              disabled={current === photos.length - 1}
              onClick={() => scrollToSlide(strip.current, current + 1, true)}
              className={`${roundButton} absolute right-3 top-1/2 hidden -translate-y-1/2 md:flex`}
            >
              <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {many && (
        <ul className="grid grid-cols-5 gap-2 md:grid-cols-6 md:gap-3">
          {photos.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                aria-label={`${i + 1} / ${photos.length}`}
                aria-pressed={i === current}
                onClick={() => scrollToSlide(strip.current, i, true)}
                className={`block w-full overflow-hidden rounded-xl border-2 transition-opacity duration-150 ${
                  i === current ? "border-ink" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" loading="lazy" className="aspect-square w-full bg-surface-low object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {viewer && (
        <Viewer
          photos={photos}
          alt={alt}
          start={current}
          onClose={(last) => {
            setViewer(false);
            scrollToSlide(strip.current, last, false); // the page shows the photo the viewer ended on
          }}
        />
      )}
    </div>
  );
}

function Viewer({
  photos,
  alt,
  start,
  onClose,
}: {
  photos: string[];
  alt: string;
  start: number;
  onClose: (index: number) => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(start);
  const [zoomed, setZoomed] = useState(false);
  // Where in the photo (0..1) the zoom was requested, so that spot stays under the finger.
  const focus = useRef({ x: 0.5, y: 0.5 });

  useEffect(() => {
    dialog.current?.showModal();
    scrollToSlide(strip.current, start, false);
    // The page behind must not scroll while the viewer is open.
    const root = document.documentElement;
    const before = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = before;
    };
  }, [start]);

  // After zooming in, bring the tapped spot to the middle of the screen.
  useLayoutEffect(() => {
    const slide = strip.current?.children[index] as HTMLElement | undefined;
    if (!zoomed || !slide) return;
    slide.scrollTo({
      left: focus.current.x * slide.scrollWidth - slide.clientWidth / 2,
      top: focus.current.y * slide.scrollHeight - slide.clientHeight / 2,
      behavior: "instant",
    });
  }, [zoomed, index]);

  function go(next: number) {
    if (next < 0 || next >= photos.length) return;
    setZoomed(false);
    scrollToSlide(strip.current, next, true);
  }

  return (
    <dialog
      ref={dialog}
      aria-label={alt}
      onClose={() => onClose(index)}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(index - 1);
        if (e.key === "ArrowRight") go(index + 1);
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-surface p-0 text-ink backdrop:bg-surface"
    >
      <div
        ref={strip}
        onScroll={(e) => {
          const now = slideOf(e.currentTarget);
          if (now === index) return;
          setIndex(now);
          setZoomed(false);
        }}
        className={`flex h-full w-full snap-x snap-mandatory overflow-x-auto ${zoomed ? "overflow-x-hidden" : ""} ${hideScrollbar}`}
      >
        {photos.map((src, i) => {
          const big = zoomed && i === index;
          return (
            <div key={src} className={`flex h-full w-full shrink-0 snap-center overflow-auto ${hideScrollbar}`}>
              {/* A tap anywhere on the photo toggles zoom; keyboard users have the browser's own zoom. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={`${alt} — ${i + 1} / ${photos.length}`}
                draggable={false}
                onClick={(e) => {
                  const box = e.currentTarget.getBoundingClientRect();
                  focus.current = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
                  setZoomed(!big);
                }}
                style={big ? { width: `${ZOOM * 100}%` } : undefined}
                className={`m-auto shrink-0 select-none ${big ? "max-w-none cursor-zoom-out" : "max-h-full max-w-full cursor-zoom-in object-contain"}`}
              />
            </div>
          );
        })}
      </div>

      <button type="button" aria-label="✕" autoFocus onClick={() => dialog.current?.close()} className={`${roundButton} absolute right-4 top-4 bg-surface-low`}>
        <X size={20} strokeWidth={1.5} aria-hidden="true" />
      </button>
      {photos.length > 1 && (
        <>
          <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-surface-low px-3 py-2 text-sm tabular-nums">
            {index + 1} / {photos.length}
          </span>
          <button
            type="button"
            aria-label="←"
            disabled={index === 0}
            onClick={() => go(index - 1)}
            className={`${roundButton} absolute left-4 top-1/2 hidden -translate-y-1/2 bg-surface-low md:flex`}
          >
            <ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="→"
            disabled={index === photos.length - 1}
            onClick={() => go(index + 1)}
            className={`${roundButton} absolute right-4 top-1/2 hidden -translate-y-1/2 bg-surface-low md:flex`}
          >
            <ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </>
      )}
    </dialog>
  );
}
