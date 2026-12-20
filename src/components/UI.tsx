import type { ButtonHTMLAttributes, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../utils/cn";

export function Button({ className, variant = "primary", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "lime" }) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45",
        variant === "primary" && "bg-[#171a2c] text-white shadow-[0_8px_24px_rgba(23,26,44,.16)] hover:-translate-y-0.5 hover:bg-[#292d49]",
        variant === "secondary" && "border border-[#d9d9df] bg-white text-[#171a2c] hover:border-[#171a2c] hover:bg-[#f8f8f5]",
        variant === "ghost" && "text-[#5f6270] hover:bg-black/5 hover:text-[#171a2c]",
        variant === "lime" && "bg-[#dfff68] text-[#171a2c] shadow-[0_8px_24px_rgba(153,180,51,.2)] hover:-translate-y-0.5 hover:bg-[#e7ff93]",
        className,
      )}
      {...props}
    />
  );
}

export function Tag({ children, tone = "neutral", className }: { children: ReactNode; tone?: "neutral" | "lime" | "violet" | "coral" | "blue"; className?: string }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold leading-none",
      tone === "neutral" && "border-black/10 bg-black/[.035] text-[#626472]",
      tone === "lime" && "border-lime-700/10 bg-[#efffc0] text-[#455514]",
      tone === "violet" && "border-violet-700/10 bg-violet-100 text-violet-800",
      tone === "coral" && "border-orange-700/10 bg-orange-100 text-orange-800",
      tone === "blue" && "border-sky-700/10 bg-sky-100 text-sky-800",
      className,
    )}>{children}</span>
  );
}

export function SourceLink({ href, children = "Mở tài liệu gốc", dark = false }: { href: string; children?: ReactNode; dark?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className={cn(
      "inline-flex items-center gap-1.5 text-xs font-semibold underline decoration-current/30 underline-offset-4 transition-colors",
      dark ? "text-white/70 hover:text-[#dfff68]" : "text-[#696b78] hover:text-indigo-700",
    )}>
      {children}<ArrowUpRight size={13} />
    </a>
  );
}

export function SectionIntro({ eyebrow, title, description, action }: { eyebrow: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
      <div className="max-w-3xl">
        <div className="mb-3 text-[11px] font-bold uppercase tracking-[.22em] text-indigo-600">{eyebrow}</div>
        <h1 className="font-display text-4xl leading-[1.02] tracking-[-.035em] text-[#171a2c] sm:text-5xl">{title}</h1>
        {description && <p className="mt-4 max-w-2xl text-sm leading-7 text-[#696b78] sm:text-base">{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function ProgressRing({ value, size = 52 }: { value: number; size?: number }) {
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" className="h-full w-full -rotate-90">
        <circle cx="24" cy="24" r={radius} fill="none" stroke="currentColor" strokeOpacity=".12" strokeWidth="4" />
        <circle cx="24" cy="24" r={radius} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - Math.min(1, Math.max(0, value)))} />
      </svg>
      <span className="absolute text-[10px] font-bold">{Math.round(value * 100)}%</span>
    </div>
  );
}
