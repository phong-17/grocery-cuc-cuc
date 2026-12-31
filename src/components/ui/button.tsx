import { LoaderCircle } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const VARIANTS = {
  primary: "bg-petal-600 text-white hover:bg-petal-700",
  secondary: "border border-petal-300 bg-white text-petal-700 hover:bg-petal-100",
  ghost: "text-petal-700 hover:bg-petal-100",
  danger: "bg-rose text-white hover:bg-ink",
};

const SIZES = {
  md: "min-h-11 px-5 text-base",
  sm: "min-h-10 px-3.5 text-sm",
  icon: "size-11 shrink-0",
};

type ButtonStyle = { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES };

export function buttonClass({ variant = "primary", size = "md" }: ButtonStyle = {}) {
  return cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors",
    "disabled:cursor-not-allowed disabled:opacity-60",
    VARIANTS[variant],
    SIZES[size],
  );
}

export function Button({
  variant,
  size,
  pending = false,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ComponentProps<"button"> & ButtonStyle & { pending?: boolean }) {
  return (
    <button
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={cn(buttonClass({ variant, size }), className)}
      {...props}
    >
      {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
      {!(pending && size === "icon") && children}
    </button>
  );
}
