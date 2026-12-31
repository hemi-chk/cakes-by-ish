import { cn } from "@/lib/utils";

/** Cupcake line icon in the same style as lucide-react (24px grid, round caps, currentColor). */
export function CupcakeIcon({ className, strokeWidth = 1.7, ...props }: React.ComponentProps<"svg">) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-6", className)}
      {...props}
    >
      {/* frosting swirl */}
      <path d="M5 12.5a2.5 2.5 0 0 1 .6-4.9A4 4 0 0 1 9.8 4.3a3.5 3.5 0 0 1 4.4 0 4 4 0 0 1 4.2 3.3 2.5 2.5 0 0 1 .6 4.9Z" />
      {/* cherry stem */}
      <path d="M12 4.3V2.5" />
      {/* wrapper */}
      <path d="M5.5 12.5 7 20.5h10l1.5-8" />
      <path d="M10 12.5l.5 8M14 12.5l-.5 8" />
    </svg>
  );
}
