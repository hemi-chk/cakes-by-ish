import { ChevronDown, CircleAlert } from "lucide-react";
import { useId } from "react";

import { cn } from "@/lib/utils";

type FieldProps = Omit<React.ComponentProps<"input">, "id"> & {
  label: string;
  /** Short hint under the field, e.g. "At least 8 characters" */
  helper?: string;
  error?: string;
};

/**
 * Labelled text input — DESIGN_SPEC.md §5.8. The helper and error are linked with aria-describedby so
 * screen readers read them with the field.
 */
export function Field({ label, helper, error, className, ...props }: FieldProps) {
  const ids = useFieldIds(helper, error);

  return (
    <div className={className}>
      <label htmlFor={ids.id} className="block text-sm font-medium text-cocoa">
        {label}
      </label>
      <input
        id={ids.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        className={cn(controlClass, "h-12 px-3.5", error ? "border-danger" : "border-line-strong")}
        {...props}
      />
      <FieldNotes ids={ids} helper={helper} error={error} />
    </div>
  );
}

type TextareaFieldProps = Omit<React.ComponentProps<"textarea">, "id"> & {
  label: string;
  helper?: string;
  error?: string;
};

/** Labelled textarea — §5.8: min height 120px, padding 12px 14px, otherwise the same as Field. */
export function TextareaField({ label, helper, error, className, ...props }: TextareaFieldProps) {
  const ids = useFieldIds(helper, error);

  return (
    <div className={className}>
      <label htmlFor={ids.id} className="block text-sm font-medium text-cocoa">
        {label}
      </label>
      <textarea
        id={ids.id}
        aria-invalid={error ? true : undefined}
        aria-describedby={ids.describedBy}
        className={cn(controlClass, "min-h-[120px] resize-y px-3.5 py-3", error ? "border-danger" : "border-line-strong")}
        {...props}
      />
      <FieldNotes ids={ids} helper={helper} error={error} />
    </div>
  );
}

type SelectFieldProps = Omit<React.ComponentProps<"select">, "id"> & {
  label: string;
  helper?: string;
  error?: string;
};

/** Labelled native select: same look as Field, with the phone's own picker on mobile. */
export function SelectField({ label, helper, error, className, children, ...props }: SelectFieldProps) {
  const ids = useFieldIds(helper, error);

  return (
    <div className={className}>
      <label htmlFor={ids.id} className="block text-sm font-medium text-cocoa">
        {label}
      </label>
      <div className="relative">
        <select
          id={ids.id}
          aria-invalid={error ? true : undefined}
          aria-describedby={ids.describedBy}
          className={cn(controlClass, "h-12 appearance-none pr-10 pl-3.5", error ? "border-danger" : "border-line-strong")}
          {...props}
        >
          {children}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-3.5 mt-1 size-5 -translate-y-1/2 text-cocoa-soft" strokeWidth={1.8} />
      </div>
      <FieldNotes ids={ids} helper={helper} error={error} />
    </div>
  );
}

const controlClass =
  "mt-2 w-full rounded-[8px] border bg-white text-base text-cocoa transition-colors outline-none placeholder:text-cocoa-soft/70 focus-visible:border-rose focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa";

type FieldIds = ReturnType<typeof useFieldIds>;

function useFieldIds(helper?: string, error?: string) {
  const id = useId();
  const helperId = `${id}-helper`;
  const errorId = `${id}-error`;
  const describedBy = [helper && !error && helperId, error && errorId].filter(Boolean).join(" ") || undefined;
  return { id, helperId, errorId, describedBy };
}

/** Helper text and error message under a field — §5.8. */
export function FieldNotes({ ids, helper, error }: { ids: Pick<FieldIds, "helperId" | "errorId">; helper?: string; error?: string }) {
  return (
    <>
      {helper && !error && (
        <p id={ids.helperId} className="mt-1.5 text-[13px] text-cocoa-soft">
          {helper}
        </p>
      )}
      {error && (
        <p id={ids.errorId} className="mt-1.5 flex items-center gap-1.5 text-[13px] text-danger">
          <CircleAlert aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.8} />
          {error}
        </p>
      )}
    </>
  );
}

/** Message for the whole form, e.g. "Wrong email or password". Announced as soon as it appears. */
export function FormError({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return (
    <p role="alert" className="flex items-start gap-2 rounded-[8px] bg-danger-bg px-3.5 py-3 text-sm text-danger">
      <CircleAlert aria-hidden="true" className="mt-px size-4 shrink-0" strokeWidth={1.8} />
      <span>{children}</span>
    </p>
  );
}
