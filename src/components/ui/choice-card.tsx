import { cn } from "@/lib/utils";

type ChoiceCardProps = {
  name: string;
  value: string;
  checked: boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  icon: React.ReactNode;
  title: string;
  text: string;
  invalid: boolean;
};

/** A big tappable radio button with an icon and a line of text. */
export function ChoiceCard({ name, value, checked, onChange, icon, title, text, invalid }: ChoiceCardProps) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-4 rounded-xl border-[1.5px] bg-white p-4 transition-colors",
        "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cocoa",
        checked ? "border-rose bg-blush-mist" : invalid ? "border-danger" : "border-line-strong hover:bg-blush-mist",
      )}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={onChange} className="sr-only" />
      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", checked ? "bg-rose text-white" : "bg-blush-soft text-rose-text")}>
        {icon}
      </span>
      <span>
        <span className="block font-medium text-cocoa">{title}</span>
        <span className="type-small block text-cocoa-soft">{text}</span>
      </span>
    </label>
  );
}
