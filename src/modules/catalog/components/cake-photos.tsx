"use client";

import { CircleAlert, ImagePlus, Star, X } from "lucide-react";
import { useEffect, useId, useRef } from "react";

import { business } from "@/config/business";
import { cn } from "@/lib/utils";

/** A photo in the editor: one already saved (key) or one just picked (file + blob preview). */
export type EditorPhoto = { id: string; key?: string; file?: File; preview: string };

const { max, types } = business.cakePhotos;

/**
 * The cake's photos. The first one is the main photo shown on the cake card; any other can be made the
 * main one, removed, or new ones added.
 */
export function CakePhotos({ photos, onChange, error }: { photos: EditorPhoto[]; onChange: (p: EditorPhoto[]) => void; error?: string }) {
  const inputId = useId();
  const errorId = `${inputId}-error`;

  // Free blob previews when the editor closes.
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  useEffect(() => () => latest.current.forEach((p) => p.file && URL.revokeObjectURL(p.preview)), []);

  function add(list: FileList | null) {
    if (!list?.length) return;
    const fresh = Array.from(list).map((file) => ({ id: crypto.randomUUID(), file, preview: URL.createObjectURL(file) }));
    onChange([...photos, ...fresh]);
  }

  function remove(id: string) {
    const gone = photos.find((p) => p.id === id);
    if (gone?.file) URL.revokeObjectURL(gone.preview);
    onChange(photos.filter((p) => p.id !== id));
  }

  function makeMain(id: string) {
    const chosen = photos.find((p) => p.id === id);
    if (chosen) onChange([chosen, ...photos.filter((p) => p.id !== id)]);
  }

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-medium text-cocoa">Photos</legend>
      <p className="type-small mt-1 text-cocoa-soft">The first photo is the main one. Up to {max}, JPG, PNG or WebP.</p>

      <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {photos.map((p, i) => (
          <li key={p.id} className="relative aspect-[4/5] overflow-hidden rounded-xl border border-line bg-blush-mist">
            {/* eslint-disable-next-line @next/next/no-img-element -- mix of saved photos and local blob previews */}
            <img src={p.preview} alt={i === 0 ? "Main photo" : `Photo ${i + 1}`} className="size-full object-cover" />
            {i === 0 ? (
              <span className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full bg-rose px-2.5 py-1 text-[12px] font-bold text-white">
                <Star aria-hidden="true" className="size-3.5 fill-white" /> Main
              </span>
            ) : (
              <button
                type="button"
                onClick={() => makeMain(p.id)}
                className="absolute bottom-2 left-2 inline-flex h-9 cursor-pointer items-center rounded-full bg-white/95 px-3 text-[13px] font-medium text-cocoa shadow-sm hover:bg-white"
              >
                Make main
              </button>
            )}
            <button
              type="button"
              aria-label={i === 0 ? "Remove main photo" : `Remove photo ${i + 1}`}
              onClick={() => remove(p.id)}
              className="absolute top-2 right-2 flex size-9 cursor-pointer items-center justify-center rounded-full bg-cocoa/75 text-white hover:bg-cocoa"
            >
              <X aria-hidden="true" className="size-4" strokeWidth={2} />
            </button>
          </li>
        ))}

        {photos.length < max && (
          <li>
            <label
              htmlFor={inputId}
              className={cn(
                "flex aspect-[4/5] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-white px-3 text-center transition-colors hover:bg-blush-mist",
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cocoa",
                error ? "border-danger" : "border-line-strong",
              )}
            >
              <ImagePlus aria-hidden="true" className="size-8 text-rose-text" strokeWidth={1.6} />
              <span className="font-medium text-cocoa">Add photos</span>
              <input
                id={inputId}
                type="file"
                accept={types.join(",")}
                multiple
                className="sr-only"
                onChange={(e) => {
                  add(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          </li>
        )}
      </ul>

      {error && (
        <p id={errorId} className="mt-2 flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
          {error}
        </p>
      )}
    </fieldset>
  );
}
