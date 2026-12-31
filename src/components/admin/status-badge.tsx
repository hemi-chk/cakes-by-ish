import { cn } from "@/lib/utils";

export type BadgeTone = "attention" | "waiting" | "active" | "done" | "muted";

const tones: Record<BadgeTone, string> = {
  attention: "bg-rose text-white",
  waiting: "bg-[#FBEBD0] text-[#7A4A0E]",
  active: "bg-blush-soft text-[#6E3540]",
  done: "bg-success-bg text-success",
  muted: "bg-line text-cocoa-soft",
};

/** Small coloured status pill for admin lists. */
export function StatusBadge({ tone, children, className }: { tone: BadgeTone; children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-[12px] leading-none font-bold whitespace-nowrap", tones[tone], className)}>
      {children}
    </span>
  );
}
