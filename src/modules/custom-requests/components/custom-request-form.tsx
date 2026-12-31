"use client";

import { Cake, Check, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { CupcakeIcon } from "@/components/brand/cupcake-icon";
import { Button } from "@/components/ui/button";
import { ChoiceCard } from "@/components/ui/choice-card";
import { Field, FormError, TextareaField } from "@/components/ui/field";
import { business } from "@/config/business";
import { londonDatePlus } from "@/lib/dates";
import { useZodForm } from "@/lib/use-zod-form";

import { checkPhotos, customRequestRules, customRequestSchema, type CustomRequestInput } from "../validation";
import { PhotoPicker, type PickedPhoto } from "./photo-picker";

const { minNoticeDays, cupcakeCount } = business.customRequest;

// Wording that changes with what's being requested.
const copy = {
  cake: {
    section: "Your cake",
    describe: "Describe your cake",
    describeHint: "e.g. A two-tier unicorn cake in pastel pink and lilac, with gold horn and her name on the top tier",
    flavourHint: "e.g. Vanilla",
    fillingHint: "e.g. Strawberry jam and buttercream",
  },
  cupcakes: {
    section: "Your cupcakes",
    describe: "Describe your cupcakes",
    describeHint: "e.g. Unicorn cupcakes in pastel pink and lilac, with gold horns and a few with the number 7",
    flavourHint: "e.g. Half vanilla, half chocolate",
    fillingHint: "e.g. Salted caramel centre",
  },
} as const;

/**
 * Custom request for a cake or cupcakes: reference photos, what it should be like, the date, allergies
 * and contact details. Nothing is paid here; Ishani sends a quote to the request's private page first.
 */
export function CustomRequestForm({ initialKind = "cake" }: { initialKind?: CustomRequestInput["kind"] }) {
  const form = useZodForm(customRequestSchema, {
    kind: initialKind,
    description: "",
    size: "",
    flavour: "",
    filling: "",
    theme: "",
    dateNeeded: "",
    allergyNotes: "",
    customerName: "",
    customerEmail: "",
    customerPhone: "",
  });
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [triedOnce, setTriedOnce] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string>();
  const [sentTo, setSentTo] = useState("");

  function onPhotosChange(next: PickedPhoto[]) {
    setPhotos(next);
    if (triedOnce) setPhotoError(checkPhotos(next.map((p) => p.file)));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setTriedOnce(true);
    const photoProblem = checkPhotos(photos.map((p) => p.file));
    setPhotoError(photoProblem);
    const data = form.validate();
    if (!data || photoProblem) {
      setError("Please check the highlighted parts of the form.");
      return;
    }

    setStatus("sending");
    setError(undefined);
    try {
      // TODO(backend): replace with the submitCustomRequest server action. Send FormData (fields + photos),
      // parse with customRequestSchema and checkPhotos again, put the photos in the private R2 bucket, save
      // with status "pending" and a fresh access_token, email the customer their /custom/<token> link and
      // notify the admin. Return the token so we can link to it below.
      await new Promise((resolve) => setTimeout(resolve, 900));
      setSentTo(data.customerEmail);
      setStatus("sent");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setStatus("idle");
      setError("We couldn't send your request. Please try again, or message us on WhatsApp.");
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="flex flex-col items-center py-6 text-center">
        <span className="flex size-16 items-center justify-center rounded-full bg-success-bg text-success">
          <Check aria-hidden="true" className="size-8" strokeWidth={1.8} />
        </span>
        <h2 className="type-display-md mt-6">Request sent!</h2>
        <p className="type-body-lg mt-4 max-w-[460px] text-cocoa-body">
          Thank you. Ishani will look at your design and send you a price. We&apos;ve emailed a link to your request
          to <strong className="font-medium text-cocoa">{sentTo}</strong>, so you can check on it any time.
        </p>
        <p className="type-small mt-3 text-cocoa-soft">Nothing to pay yet. You only pay once you accept the quote.</p>
        <Button asChild className="mt-8">
          {/* TODO(backend): link to the real /custom/<token> returned by submitCustomRequest */}
          <Link href="/custom/demo-pending">View your request</Link>
        </Button>
      </div>
    );
  }

  const description = form.field("description");
  // Switching between cake and cupcakes clears the size, since "8 inch" and "24" don't carry over.
  const kindField = {
    ...form.field("kind"),
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => form.set({ kind: e.target.value as CustomRequestInput["kind"], size: "" }),
  };
  const kind = kindField.value === "cupcakes" ? "cupcakes" : "cake";
  const text = copy[kind];
  const sending = status === "sending";

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-10">
      <FormError>{error}</FormError>

      <fieldset>
        <legend className="type-title mb-4 text-cocoa">What would you like?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          <ChoiceCard
            {...kindField}
            value="cake"
            checked={kind === "cake"}
            icon={<Cake aria-hidden="true" className="size-6" strokeWidth={1.7} />}
            title="A custom cake"
            text="Any size, any theme"
            invalid={false}
          />
          <ChoiceCard
            {...kindField}
            value="cupcakes"
            checked={kind === "cupcakes"}
            icon={<CupcakeIcon className="size-6" />}
            title="Custom cupcakes"
            text={`Your own design, from ${cupcakeCount.min}`}
            invalid={false}
          />
        </div>
      </fieldset>

      <FormSection title={text.section} step={1}>
        <PhotoPicker photos={photos} onChange={onPhotosChange} error={photoError ?? undefined} />
        <TextareaField
          label={text.describe}
          placeholder={text.describeHint}
          maxLength={customRequestRules.descriptionMax}
          helper={`${description.value.length} / ${customRequestRules.descriptionMax}`}
          {...description}
        />
        {kind === "cake" ? (
          <Field key="cake-size" label="Size or servings" placeholder="e.g. 8 inch round, or about 20 people" {...form.field("size")} />
        ) : (
          <Field
            key="cupcake-count"
            label="How many cupcakes"
            type="number"
            inputMode="numeric"
            min={cupcakeCount.min}
            max={cupcakeCount.max}
            placeholder="e.g. 24"
            helper={`From ${cupcakeCount.min} to ${cupcakeCount.max}`}
            className="sm:max-w-[280px]"
            {...form.field("size")}
          />
        )}
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Flavour (optional)" placeholder={text.flavourHint} {...form.field("flavour")} />
          <Field label="Filling (optional)" placeholder={text.fillingHint} {...form.field("filling")} />
        </div>
        <Field label="Theme or colours (optional)" placeholder="e.g. Pastel rainbow, football, Frozen colours" {...form.field("theme")} />
      </FormSection>

      <FormSection title="When and allergies" step={2}>
        <Field
          label="Date you need it"
          type="date"
          min={londonDatePlus(minNoticeDays)}
          helper={`At least ${minNoticeDays} days from today`}
          className="sm:max-w-[280px]"
          {...form.field("dateNeeded")}
        />
        <TextareaField
          label="Allergies or dietary needs (optional)"
          placeholder="e.g. Nut allergy, or eggless please"
          maxLength={customRequestRules.allergyMax}
          className="[&_textarea]:min-h-[88px]"
          {...form.field("allergyNotes")}
        />
      </FormSection>

      <FormSection title="Your details" step={3} note="So we can send you the quote. No account needed.">
        <Field label="Your name" autoComplete="name" {...form.field("customerName")} />
        <div className="grid gap-6 sm:grid-cols-2">
          <Field label="Email" type="email" autoComplete="email" inputMode="email" {...form.field("customerEmail")} />
          <Field label="Phone" type="tel" autoComplete="tel" inputMode="tel" {...form.field("customerPhone")} />
        </div>
      </FormSection>

      <div className="flex flex-col gap-3 border-t border-line pt-8">
        <Button type="submit" size="lg" className="w-full sm:w-auto sm:self-start" disabled={sending}>
          {sending ? <Loader2 aria-label="Sending" className="animate-spin" /> : "Send my request"}
        </Button>
        <p className="type-small text-cocoa-soft">Nothing to pay now. Ishani will send you a price first.</p>
      </div>
    </form>
  );
}

function FormSection({ title, step, note, children }: { title: string; step: number; note?: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-6">
      <legend className="mb-6 flex items-center gap-3">
        <span aria-hidden="true" className="flex size-8 items-center justify-center rounded-full bg-rose text-sm font-bold text-white">
          {step}
        </span>
        <span className="type-title text-cocoa">{title}</span>
      </legend>
      {note && <p className="type-small -mt-3 text-cocoa-soft">{note}</p>}
      {children}
    </fieldset>
  );
}
