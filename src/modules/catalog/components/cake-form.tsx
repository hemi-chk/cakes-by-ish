"use client";

import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field, FormError, SelectField, TextareaField } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import type { Cake, CakeType } from "@/lib/data/types";
import { useZodForm } from "@/lib/use-zod-form";

import { cakeRules, cakeSchema, checkCakePhotos, penceToPounds, slugify } from "../validation";
import { CakePhotos, type EditorPhoto } from "./cake-photos";

type Props = {
  types: CakeType[];
  /** The cake being edited, or undefined for a new one. */
  cake?: Cake;
};

/** Add or edit a cake (admin). Big touch targets and plain words: Ishani mostly uses this on her phone. */
export function CakeForm({ types, cake }: Props) {
  const router = useRouter();
  const form = useZodForm(cakeSchema, {
    name: cake?.name ?? "",
    cakeTypeId: cake ? String(cake.cakeTypeId) : "",
    price: cake ? penceToPounds(cake.price) : "",
    description: cake?.description ?? "",
    imageAlt: cake?.imageAlt ?? "",
    available: cake?.available ?? true,
    featured: cake?.featured ?? false,
  });
  const [photos, setPhotos] = useState<EditorPhoto[]>(() => (cake?.imageKeys ?? []).map((key) => ({ id: key, key, preview: key })));
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState<"idle" | "saving" | "deleting">("idle");
  const [error, setError] = useState<string>();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const name = form.field("name");
  const description = form.field("description");
  const typeSlug = types.find((t) => String(t.id) === form.values.cakeTypeId)?.slug ?? "[type]";
  // Existing cakes keep their address so old links and shares keep working.
  const slug = cake?.slug ?? (slugify(name.value) || "[name]");

  function onPhotosChange(next: EditorPhoto[]) {
    setPhotos(next);
    if (tried) setPhotoError(checkCakePhotos(next));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    const photoProblem = checkCakePhotos(photos);
    setPhotoError(photoProblem);
    const data = form.validate();
    if (!data || photoProblem) {
      setError("Please check the highlighted fields.");
      return;
    }

    setStatus("saving");
    setError(undefined);
    try {
      // TODO(backend): saveCake server action. Check role === "admin", parse with cakeSchema and
      // checkCakePhotos again, upload new photos to R2, keep `photos` order (first = main) as image_keys,
      // give new cakes a unique slug from slugify(name), then revalidate /, /cakes and the cake's pages.
      await new Promise((resolve) => setTimeout(resolve, 700));
      router.push(`/admin/cakes?saved=${encodeURIComponent(data.name)}`);
    } catch {
      setStatus("idle");
      setError("We couldn't save the cake. Please try again.");
    }
  }

  async function onDelete() {
    setStatus("deleting");
    try {
      // TODO(backend): deleteCake server action (admin only). Old orders keep their own copy of the price,
      // so deleting a cake doesn't change them; remove its photos from R2 and revalidate the pages.
      await new Promise((resolve) => setTimeout(resolve, 600));
      router.push(`/admin/cakes?deleted=${encodeURIComponent(cake?.name ?? "")}`);
    } catch {
      setStatus("idle");
      setConfirmDelete(false);
      setError("We couldn't delete the cake. Please try again.");
    }
  }

  const busy = status !== "idle";

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-6">
      <FormError>{error}</FormError>

      <div className="rounded-2xl border border-line bg-white p-5 sm:p-6">
        <CakePhotos photos={photos} onChange={onPhotosChange} error={photoError ?? undefined} />
      </div>

      <div className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-5 sm:p-6">
        <Field label="Name" maxLength={cakeRules.nameMax} {...name} />
        <div className="grid gap-6 sm:grid-cols-2">
          <SelectField label="Cake type" {...form.field("cakeTypeId")}>
            <option value="" disabled>
              Choose a type
            </option>
            {types.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </SelectField>
          <Field label="Price (£)" inputMode="decimal" placeholder="45 or 45.50" autoComplete="off" {...form.field("price")} />
        </div>
        <TextareaField
          label="Description (optional)"
          placeholder="e.g. Pink drip cake topped with macarons and gold meringue kisses."
          maxLength={cakeRules.descriptionMax}
          helper={`${description.value.length} / ${cakeRules.descriptionMax}`}
          className="[&_textarea]:min-h-[96px]"
          {...description}
        />
        <TextareaField
          label="Describe the main photo (optional)"
          placeholder="e.g. Pink drip birthday cake with macarons and a Happy Birthday topper"
          helper="Read out to people who can't see the photo. If you leave it empty, the cake's name is used."
          maxLength={cakeRules.altMax}
          className="[&_textarea]:min-h-[80px]"
          {...form.field("imageAlt")}
        />
        <p className="type-small -mt-2 break-all text-cocoa-soft">
          Web address: <span className="font-medium text-cocoa">cakesbyish.co.uk/cakes/{typeSlug}/{slug}</span>
        </p>
      </div>

      <div className="flex flex-col divide-y divide-line rounded-2xl border border-line bg-white px-5 sm:px-6">
        <Switch
          className="py-3"
          label="Available"
          description={form.values.available ? "Shown on the site. Customers can order it" : "Hidden from the site"}
          checked={form.values.available}
          onCheckedChange={(available) => form.set({ available })}
        />
        <Switch
          className="py-3"
          label="Popular"
          description="Shown first, with a Popular tag"
          checked={form.values.featured}
          onCheckedChange={(featured) => form.set({ featured })}
        />
      </div>

      {/* Sticky on phones so Save is always in reach above the bottom bar */}
      <div className="sticky bottom-20 z-10 -mx-4 flex flex-col-reverse gap-3 border-t border-line bg-cream/95 px-4 py-3 backdrop-blur sm:mx-0 sm:flex-row sm:items-center sm:rounded-2xl sm:border lg:bottom-4">
        {cake && (
          <Button type="button" variant="link" className="text-danger hover:text-danger sm:mr-auto" onClick={() => setConfirmDelete(true)} disabled={busy}>
            <Trash2 className="size-4!" /> Delete cake
          </Button>
        )}
        <Button type="button" variant="outline" className="sm:ml-auto" onClick={() => router.push("/admin/cakes")} disabled={busy}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {status === "saving" ? <Loader2 aria-label="Saving" className="animate-spin" /> : cake ? "Save changes" : "Add cake"}
        </Button>
      </div>

      <Dialog open={confirmDelete} onOpenChange={(open) => !busy && setConfirmDelete(open)}>
        <DialogContent>
          <DialogTitle>Delete {cake?.name}?</DialogTitle>
          <DialogDescription className="type-body text-cocoa-body">
            This can&apos;t be undone. If you might sell it again, switch off <strong className="font-medium text-cocoa">Available</strong>{" "}
            instead to hide it.
          </DialogDescription>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row-reverse">
            <Button className="bg-danger hover:bg-[#8f1c13] sm:flex-1" onClick={onDelete} disabled={busy}>
              {status === "deleting" ? <Loader2 aria-label="Deleting" className="animate-spin" /> : "Yes, delete"}
            </Button>
            <DialogClose asChild>
              <Button variant="outline" className="sm:flex-1" disabled={busy}>
                Keep it
              </Button>
            </DialogClose>
          </div>
        </DialogContent>
      </Dialog>
    </form>
  );
}
