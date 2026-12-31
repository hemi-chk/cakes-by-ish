"use client";

import { Check, CircleAlert, Loader2, Star } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { DialogClose, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Field, FormError, TextareaField } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { useZodForm } from "@/lib/use-zod-form";

import { reviewRules, reviewSchema } from "../validation";

/**
 * Leave-a-review form, shown inside the reviews dialog. After sending, it swaps to a thank-you note:
 * reviews only appear on the site once the admin approves them.
 */
export function ReviewForm() {
  const form = useZodForm(reviewSchema, { customerName: "", rating: "", text: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string>();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const data = form.validate();
    if (!data) return;

    setStatus("sending");
    setError(undefined);
    try {
      // TODO(backend): replace with the submitReview server action (parses with reviewSchema, checks the
      // Turnstile token, saves with approved = false).
      await new Promise((resolve) => setTimeout(resolve, 600));
      setStatus("sent");
    } catch {
      setStatus("idle");
      setError("We couldn't send your review. Please try again.");
    }
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col items-center text-center" role="status">
        <span className="flex size-14 items-center justify-center rounded-full bg-success-bg text-success">
          <Check aria-hidden="true" className="size-7" strokeWidth={1.8} />
        </span>
        <DialogTitle className="mt-5 pr-0">Thank you!</DialogTitle>
        <DialogDescription className="type-body mt-3 text-cocoa-body">
          Your review has been sent. It will appear on the site once Ishani has had a look.
        </DialogDescription>
        <DialogClose asChild>
          <Button className="mt-7">Close</Button>
        </DialogClose>
      </div>
    );
  }

  const text = form.field("text");

  return (
    <>
      <DialogTitle>Leave a review</DialogTitle>
      <DialogDescription>Tell us about your cake. Reviews appear once they&apos;ve been approved.</DialogDescription>

      <form noValidate onSubmit={onSubmit} className="mt-6 flex flex-col gap-5">
        <FormError>{error}</FormError>
        <StarInput {...form.field("rating")} />
        <Field label="Your name" autoComplete="name" helper="Shown with your review" {...form.field("customerName")} />
        <TextareaField
          label="Your review"
          maxLength={reviewRules.textMax}
          helper={`${text.value.length} / ${reviewRules.textMax}`}
          {...text}
        />
        <Button type="submit" className="mt-1 w-full" disabled={status === "sending"}>
          {status === "sending" ? <Loader2 aria-label="Sending" className="size-4 animate-spin" /> : "Send review"}
        </Button>
      </form>
    </>
  );
}

type StarInputProps = {
  name: string;
  value: string;
  error?: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

/** 1–5 star picker built from real radio buttons, so arrow keys and screen readers work as usual. */
function StarInput({ name, value, error, onChange }: StarInputProps) {
  const errorId = useId();
  const selected = Number(value) || 0;

  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="text-sm font-medium text-cocoa">Your rating</legend>
      <div className="mt-1 -ml-1.5 flex">
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            className="flex size-11 cursor-pointer items-center justify-center rounded-[4px] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-cocoa"
          >
            <input
              type="radio"
              name={name}
              value={String(n)}
              checked={selected === n}
              onChange={onChange}
              className="sr-only"
            />
            <span className="sr-only">{n === 1 ? "1 star" : `${n} stars`}</span>
            <Star
              aria-hidden="true"
              strokeWidth={1.8}
              className={cn(
                "size-8 transition-colors",
                n <= selected ? "fill-rose-dot text-rose-dot" : "fill-transparent text-line-strong hover:text-rose-dot",
              )}
            />
          </label>
        ))}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
          {error}
        </p>
      )}
    </fieldset>
  );
}
