/**
 * Design system DEVLAB — « Carnet de laboratoire » (voir docs/DESIGN.md).
 * Principes : filets plutôt que boîtes, étiquettes mono, titres serif, un seul accent rare (vermillon).
 */
import { animate, motion, useInView, useMotionValue, useTransform } from "framer-motion";
import { LoaderCircle, type LucideIcon } from "lucide-react";
import {
  forwardRef,
  useEffect,
  useRef,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { cn } from "../../lib/utils";

export const EASE_INK = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------ Button */
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: "sm" | "md";
  icon?: LucideIcon;
  loading?: boolean;
};

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent font-medium hover:bg-accent/90",
  secondary: "border border-line bg-card text-fg hover:border-fg/30",
  ghost: "text-muted hover:bg-surface hover:text-fg",
  danger: "border border-danger/40 text-danger hover:bg-danger/10",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", size = "md", icon: Icon, loading, className, children, disabled, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        "group/btn inline-flex select-none items-center justify-center gap-2 rounded-[3px] text-sm transition-[background-color,border-color,color,transform] duration-150",
        "active:translate-y-px disabled:pointer-events-none disabled:opacity-45",
        size === "sm" ? "h-8 px-3 text-[13px]" : "h-10 px-4",
        VARIANTS[variant],
        className,
      )}
      {...rest}
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
      ) : (
        Icon && <Icon className="size-4 transition-transform duration-200 group-hover/btn:translate-x-0.5" aria-hidden />
      )}
      {children}
    </button>
  );
});

/* ------------------------------------------------------------------ Panels */
/** Panneau encadré : à réserver aux zones interactives (formulaires, labs, éditeurs). */
export function Card({ className, interactive, ...rest }: HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "card",
        interactive && "transition-[border-color,transform] duration-200 hover:-translate-y-px hover:border-fg/25",
        className,
      )}
      {...rest}
    />
  );
}

/**
 * En-tête de panneau. L'icône est volontairement ignorée : les titres n'ont pas d'icône décorative
 * (le paramètre reste accepté pour compatibilité).
 */
export function CardHeader({
  title,
  action,
  subtitle,
}: {
  title: string;
  icon?: LucideIcon;
  action?: ReactNode;
  subtitle?: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3 border-b border-line-soft px-5 py-3.5">
      <div className="min-w-0">
        <h3 className="truncate text-[14px] font-medium">{title}</h3>
        {subtitle && <p className="mt-0.5 truncate text-xs text-faint">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

/** Section éditoriale sans boîte : étiquette mono, titre serif, filet. */
export function Section({
  label,
  title,
  action,
  children,
  className,
}: {
  label?: string;
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("border-t border-line pt-5", className)}>
      {(label || title || action) && (
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            {label && <p className="label-xs">{label}</p>}
            {title && <h2 className="serif mt-1 text-[22px] leading-tight">{title}</h2>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

/* ------------------------------------------------------------------ Tags */
type Tone = "accent" | "info" | "violet" | "warn" | "danger" | "signal" | "neutral";
const TONE_TEXT: Record<Tone, string> = {
  accent: "text-accent",
  info: "text-info",
  violet: "text-violet",
  warn: "text-warn",
  danger: "text-danger",
  signal: "text-signal",
  neutral: "text-muted",
};

/** Étiquette de spécimen (anciennement « badge ») : mono, petite, sans pilule. */
export function Badge({ tone = "neutral", className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap font-mono text-[10.5px] font-medium uppercase tracking-[0.08em]",
        TONE_TEXT[tone],
        className,
      )}
    >
      {tone !== "neutral" && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

export function MethodBadge({ method }: { method: string }) {
  const tone: Record<string, Tone> = { GET: "accent", POST: "info", PUT: "warn", PATCH: "violet", DELETE: "danger" };
  return (
    <span className={cn("font-mono text-[11px] font-semibold tracking-wide", TONE_TEXT[tone[method] ?? "neutral"])}>{method}</span>
  );
}

export function StatusCode({ status }: { status: number | null | undefined }) {
  if (!status) return <span className="font-mono text-[11px] text-faint">—</span>;
  const tone: Tone = status < 300 ? "accent" : status < 400 ? "warn" : "danger";
  return (
    <span className={cn("num rounded-[2px] border border-current/30 px-1 font-mono text-[11px] font-semibold", TONE_TEXT[tone])}>
      {status}
    </span>
  );
}

export function StatusDot({ tone, pulse }: { tone: "ok" | "warn" | "error" | "neutral"; pulse?: boolean }) {
  const color = { ok: "bg-accent", warn: "bg-warn", error: "bg-danger", neutral: "bg-faint" }[tone];
  return (
    <span className="relative inline-flex size-2" aria-hidden>
      {pulse && <span className={cn("absolute inset-0 animate-ping rounded-full opacity-50", color)} />}
      <span className={cn("relative inline-flex size-2 rounded-full", color)} />
    </span>
  );
}

/* ------------------------------------------------------------------ Loading */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn("relative overflow-hidden rounded-[3px] bg-surface", className)} aria-hidden>
      <div className="absolute inset-0 -translate-x-full animate-[shimmer_1.8s_infinite] bg-gradient-to-r from-transparent via-card/70 to-transparent" />
    </div>
  );
}

/* ------------------------------------------------------------------ Progress */
export function ProgressBar({
  value,
  tone = "accent",
  className,
  height = "h-[3px]",
  label,
}: {
  value: number;
  tone?: "accent" | "info" | "violet" | "warn" | "signal";
  className?: string;
  height?: string;
  label?: string;
}) {
  const color = { accent: "bg-accent", info: "bg-info", violet: "bg-violet", warn: "bg-warn", signal: "bg-signal" }[tone];
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className={cn("w-full overflow-hidden bg-line", height, className)}
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <motion.div
        className={cn("h-full", color)}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.9, ease: EASE_INK }}
      />
    </div>
  );
}

export function AnimatedNumber({ value, className, suffix = "" }: { value: number; className?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const motionValue = useMotionValue(0);
  const rounded = useTransform(motionValue, (v) => `${Math.round(v)}${suffix}`);

  useEffect(() => {
    if (!inView) return;
    const controls = animate(motionValue, value, { duration: 1.1, ease: EASE_INK });
    return () => controls.stop();
  }, [inView, value, motionValue]);

  return (
    <motion.span ref={ref} className={cn("num", className)}>
      {rounded}
    </motion.span>
  );
}

/* ------------------------------------------------------------------ Typography motion */
/**
 * Révélation par masque : chaque mot remonte depuis une fenêtre invisible.
 * Le texte complet est fourni aux lecteurs d'écran (span sr-only), les mots animés sont masqués.
 */
export function RevealText({
  text,
  as: Tag = "span",
  className,
  delay = 0,
  id,
}: {
  text: string;
  as?: "span" | "h1" | "h2" | "p";
  className?: string;
  delay?: number;
  id?: string;
}) {
  const words = text.split(" ");
  return (
    <Tag className={className} id={id}>
      <span className="sr-only">{text}</span>
      {words.map((word, i) => (
        <span key={`${word}-${i}`} className="inline-block overflow-hidden pb-[0.12em] align-bottom" aria-hidden>
          <motion.span
            className="inline-block"
            initial={{ y: "105%" }}
            animate={{ y: 0 }}
            transition={{ duration: 0.75, ease: EASE_INK, delay: delay + i * 0.045 }}
          >
            {word}
            {i < words.length - 1 ? " " : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Souligné manuscrit au crayon vermillon, tracé à l'apparition. Un seul par écran. */
export function InkUnderline({ children, delay = 0.5 }: { children: ReactNode; delay?: number }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      {children}
      <svg
        className="pointer-events-none absolute -bottom-[0.12em] left-0 h-[0.32em] w-full overflow-visible text-signal"
        viewBox="0 0 200 12"
        preserveAspectRatio="none"
        aria-hidden
      >
        <motion.path
          d="M2 8 C 40 3, 90 2, 130 5 S 185 9, 198 4"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9, ease: EASE_INK, delay }}
        />
      </svg>
    </span>
  );
}

/* ------------------------------------------------------------------ Page header */
export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-10 grid gap-6 border-b border-line pb-7 lg:grid-cols-12 lg:items-end">
      <div className="min-w-0 lg:col-span-8">
        {eyebrow && <p className="label-xs mb-3">{eyebrow}</p>}
        <RevealText as="h1" text={title} className="display text-[40px] sm:text-[52px]" />
        {description && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="mt-4 max-w-2xl text-[16px] leading-relaxed text-muted"
          >
            {description}
          </motion.p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 lg:col-span-4 lg:justify-end">{actions}</div>}
    </header>
  );
}

/* ------------------------------------------------------------------ States */
export function EmptyState({
  title,
  description,
  action,
}: {
  icon?: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="px-6 py-10 text-center">
      <p className="serif text-[19px] italic text-muted">{title}</p>
      {description && <p className="mx-auto mt-1.5 max-w-sm text-[13px] text-faint">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex items-start justify-between gap-3 border-l-2 border-danger bg-danger/5 px-4 py-3 text-sm">
      <p className="text-fg/90">
        <span className="label-xs mr-2 text-danger">Erreur</span>
        {message}
      </p>
      {onRetry && (
        <button onClick={onRetry} className="shrink-0 text-xs text-muted underline-offset-2 hover:text-fg hover:underline">
          Réessayer
        </button>
      )}
    </div>
  );
}

export function Kbd({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex h-5 min-w-5 items-center justify-center rounded-[2px] border border-line bg-card px-1 font-mono text-[10px] text-muted">
      {children}
    </kbd>
  );
}

/* ------------------------------------------------------------------ Tabs (onglets de carnet) */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
  layoutId,
  className,
}: {
  tabs: { key: T; label: string; icon?: LucideIcon; count?: number }[];
  value: T;
  onChange: (key: T) => void;
  layoutId: string;
  className?: string;
}) {
  return (
    <div role="tablist" className={cn("flex gap-5 overflow-x-auto", className)}>
      {tabs.map(({ key, label, count }) => {
        const active = key === value;
        return (
          <button
            key={key}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(key)}
            className={cn(
              "relative flex shrink-0 items-center gap-1.5 py-2 text-[13.5px] transition-colors",
              active ? "text-fg" : "text-muted hover:text-fg",
            )}
          >
            {label}
            {count !== undefined && count > 0 && <span className="num font-mono text-[10.5px] text-faint">{count}</span>}
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-x-0 -bottom-px h-[2px] bg-signal"
                transition={{ type: "spring", stiffness: 520, damping: 40 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ Stagger */
export const stagger = {
  container: { hidden: {}, show: { transition: { staggerChildren: 0.06 } } },
  item: {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_INK } },
  },
} as const;
