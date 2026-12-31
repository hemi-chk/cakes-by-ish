"use client";

import { Switch as SwitchPrimitive } from "radix-ui";
import { useId } from "react";

import { cn } from "@/lib/utils";

type Props = Omit<React.ComponentProps<typeof SwitchPrimitive.Root>, "id"> & {
  label: string;
  /** Short line under the label, e.g. "Customers can order it". */
  description?: string;
};

/** On/off switch with its label, the whole row tappable (44px+ tall). */
export function Switch({ label, description, className, ...props }: Props) {
  const id = useId();
  return (
    <div className={cn("flex min-h-11 items-center justify-between gap-4", className)}>
      <label htmlFor={id} className="cursor-pointer">
        <span className="block font-medium text-cocoa">{label}</span>
        {description && <span className="type-small block text-cocoa-soft">{description}</span>}
      </label>
      <SwitchPrimitive.Root
        id={id}
        className="peer inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full bg-[#A3868B] p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cocoa disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-rose"
        {...props}
      >
        <SwitchPrimitive.Thumb className="block size-6 rounded-full bg-white shadow-sm transition-transform data-[state=checked]:translate-x-5 motion-reduce:transition-none" />
      </SwitchPrimitive.Root>
    </div>
  );
}
