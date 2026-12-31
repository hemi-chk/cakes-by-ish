"use client";

import { CircleAlert, ImagePlus, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { business } from "@/config/business";
import { cn } from "@/lib/utils";

const { max, types } = business.customRequest.photos;

/** A chosen photo and its preview URL (null when the browser can't show it, e.g. HEIC). */
export type PickedPhoto = { file: File; preview: string | null };

type Props = {
  photos: PickedPhoto[];
  onChange: (photos: PickedPhoto[]) => void;
  error?: string;
};

/**
 * Reference photo picker: a big tap/drop target that opens the camera roll on phones, then a row of
 * previews with a remove button each. HEIC photos can't be previewed outside Safari, so they show
 * their file name instead.
 */
export function PhotoPicker({ photos, onChange, error }: Props) {
  const inputId = useId();
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const [dragging, setDragging] = useState(false);

  // Free the preview URLs when the form goes away.
  const latest = useRef(photos);
  useEffect(() => {
    latest.current = photos;
  }, [photos]);
  useEffect(() => () => latest.current.forEach((p) => p.preview && URL.revokeObjectURL(p.preview)), []);

  function add(list: FileList | null) {
    if (!list?.length) return;
    // Skip exact duplicates (same name and size picked twice).
    const seen = new Set(photos.map((p) => key(p.file)));
    const fresh = Array.from(list)
      .filter((f) => !seen.has(key(f)))
      .map((file) => ({ file, preview: canPreview(file) ? URL.createObjectURL(file) : null }));
    onChange([...photos, ...fresh]);
  }

  function remove(index: number) {
    const gone = photos[index];
    if (gone?.preview) URL.revokeObjectURL(gone.preview);
    onChange(photos.filter((_, j) => j !== index));
  }

  const full = photos.length >= max;

  return (
    <fieldset aria-describedby={[hintId, error && errorId].filter(Boolean).join(" ")}>
      <legend className="text-sm font-medium text-cocoa">Photos of the cake you&apos;d like</legend>
      <p id={hintId} className="type-small mt-1 text-cocoa-soft">
        Screenshots and saved pictures are perfect. Up to {max} photos.
      </p>

      {!full && (
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            add(e.dataTransfer.files);
          }}
          className={cn(
            "mt-3 flex min-h-[148px] cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed px-5 py-6 text-center transition-colors",
            "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cocoa",
            dragging ? "border-rose bg-blush-mist" : error ? "border-danger bg-white" : "border-line-strong bg-white hover:bg-blush-mist",
          )}
        >
          <ImagePlus aria-hidden="true" className="size-8 text-rose-text" strokeWidth={1.6} />
          <span className="font-medium text-cocoa">{photos.length ? "Add another photo" : "Add photos"}</span>
          <span className="type-small text-cocoa-soft">Tap to choose, or drag them here</span>
          <input
            id={inputId}
            type="file"
            accept={[...types, ".heic", ".heif"].join(",")}
            multiple
            className="sr-only"
            onChange={(e) => {
              add(e.target.files);
              e.target.value = ""; // so picking the same photo again after removing it still works
            }}
          />
        </label>
      )}

      {photos.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {photos.map(({ file, preview }, i) => (
            <li key={key(file)} className="relative aspect-square overflow-hidden rounded-lg border border-line bg-blush-mist">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element -- local blob preview, next/image can't load it
                <img src={preview} alt={`Your photo ${i + 1}`} className="size-full object-cover" />
              ) : (
                <span className="flex size-full items-center justify-center p-2 text-center text-[12px] break-all text-cocoa-body">
                  {file.name}
                </span>
              )}
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => remove(i)}
                className="absolute top-1 right-1 flex size-8 items-center justify-center rounded-full bg-cocoa/75 text-white transition-colors hover:bg-cocoa"
              >
                <X aria-hidden="true" className="size-4" strokeWidth={2} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {error && (
        <p id={errorId} className="mt-2 flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
          {error}
        </p>
      )}
    </fieldset>
  );
}

function key(f: File) {
  return `${f.name}:${f.size}:${f.lastModified}`;
}

function canPreview(f: File) {
  return ["image/jpeg", "image/png", "image/webp"].includes(f.type);
}
