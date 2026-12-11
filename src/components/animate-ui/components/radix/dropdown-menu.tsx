"use client";

import * as React from "react";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { ChevronRight } from "lucide-react";

type CheckAnimationType = "draw" | "pop";

const AnimateUIContext = createContext<{ checkAnimation: CheckAnimationType }>({
  checkAnimation: "draw",
});

export function AnimateUIProvider({
  checkAnimation = "draw",
  children,
}: {
  checkAnimation?: CheckAnimationType;
  children: React.ReactNode;
}) {
  return (
    <AnimateUIContext.Provider value={{ checkAnimation }}>
      {children}
    </AnimateUIContext.Provider>
  );
}

interface DropdownContextValue {
  open: boolean;
  setOpen: (next: boolean) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

function useDropdown() {
  const ctx = useContext(DropdownContext);
  if (!ctx) {
    throw new Error("DropdownMenu components must be used inside DropdownMenu");
  }
  return ctx;
}

export function DropdownMenu({
  open: controlledOpen,
  onOpenChange,
  hoverOpen = false,
  className = "",
  children,
}: {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  hoverOpen?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const hoverTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, setOpen]);

  useEffect(() => {
    return () => {
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    };
  }, []);

  const handleMouseEnter = () => {
    if (!hoverOpen) return;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    setOpen(true);
  };

  const handleMouseLeave = () => {
    if (!hoverOpen) return;
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => setOpen(false), 120);
  };

  return (
    <DropdownContext.Provider value={{ open, setOpen, containerRef }}>
      <div
        ref={containerRef}
        data-slot="dropdown-menu"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        className={`relative inline-block ${className}`}
      >
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

export function DropdownMenuPortal({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function DropdownMenuTrigger({
  asChild,
  className = "",
  children,
}: {
  asChild?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const { open, setOpen } = useDropdown();

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{
      onClick?: (e: React.MouseEvent) => void;
      "aria-expanded"?: boolean;
      "aria-haspopup"?: string;
    }>;
    return React.cloneElement(child, {
      "aria-expanded": open,
      "aria-haspopup": "menu",
      onClick: (e: React.MouseEvent) => {
        child.props?.onClick?.(e);
        setOpen(!open);
      },
    });
  }

  return (
    <button
      type="button"
      data-slot="dropdown-menu-trigger"
      aria-expanded={open}
      aria-haspopup="menu"
      onClick={() => setOpen(!open)}
      className={className}
    >
      {children}
    </button>
  );
}

export function DropdownMenuContent({
  className = "",
  align = "start",
  side = "bottom",
  sideOffset = 6,
  children,
}: {
  className?: string;
  align?: "start" | "center" | "end";
  side?: "top" | "right" | "bottom" | "left";
  sideOffset?: number;
  children: React.ReactNode;
}) {
  const { open } = useDropdown();
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (open) {
      const raf = requestAnimationFrame(() => {
        setClosing(false);
        setRendered(true);
      });
      return () => cancelAnimationFrame(raf);
    }
    if (rendered) {
      const raf = requestAnimationFrame(() => setClosing(true));
      const timer = setTimeout(() => {
        setRendered(false);
        setClosing(false);
      }, 170);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    }
  }, [open, rendered]);

  if (!rendered && !open) return null;

  const alignClass =
    align === "end"
      ? "right-0"
      : align === "center"
        ? "left-1/2 -translate-x-1/2"
        : "left-0";

  const sideClass = side === "top" ? "bottom-full mb-1.5" : "top-full";

  return (
    <div
      role="menu"
      data-slot="dropdown-menu-content"
      data-state={closing ? "closed" : "open"}
      style={{
        marginTop: side === "bottom" ? `${sideOffset}px` : undefined,
        marginBottom: side === "top" ? `${sideOffset}px` : undefined,
        animation: `${closing ? "ui-dropdown-out" : "ui-dropdown-in"} ${
          closing ? "0.16s" : "0.22s"
        } cubic-bezier(0.16, 1, 0.3, 1) forwards`,
      }}
      className={`absolute ${sideClass} ${alignClass} z-50 min-w-44 rounded-xl p-1.5 bg-white/85 backdrop-blur-2xl backdrop-saturate-150 text-[#13221C] ring-1 ring-[#0B3C2D]/12 shadow-xl overflow-x-hidden overflow-y-auto max-h-80 ${className}`}
    >
      {children}
    </div>
  );
}

export function DropdownMenuGroup({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div role="group" data-slot="dropdown-menu-group" className={className}>
      {children}
    </div>
  );
}

export function DropdownMenuLabel({
  className = "",
  inset = false,
  children,
}: {
  className?: string;
  inset?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      data-slot="dropdown-menu-label"
      className={`px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-ink-muted ${
        inset ? "pl-7" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}

export function DropdownMenuSeparator({ className = "" }: { className?: string }) {
  return (
    <div
      role="separator"
      data-slot="dropdown-menu-separator"
      className={`my-1 -mx-1 h-px bg-[#0B3C2D]/10 ${className}`}
    />
  );
}

export function DropdownMenuShortcut({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={`ml-auto text-[11px] tracking-widest text-ink-muted ${className}`}
    >
      {children}
    </span>
  );
}

export function DropdownMenuItem({
  className = "",
  inset = false,
  variant = "default",
  disabled = false,
  closeOnSelect = true,
  onSelect,
  onClick,
  children,
}: {
  className?: string;
  inset?: boolean;
  variant?: "default" | "destructive";
  disabled?: boolean;
  closeOnSelect?: boolean;
  onSelect?: () => void;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  const { setOpen } = useDropdown();

  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      data-slot="dropdown-menu-item"
      data-variant={variant}
      onClick={() => {
        if (disabled) return;
        onSelect?.();
        onClick?.();
        if (closeOnSelect) setOpen(false);
      }}
      className={`w-full text-left relative flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold outline-none select-none transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-45 ${
        variant === "destructive"
          ? "text-rose-700 hover:bg-rose-50 focus:bg-rose-50"
          : "text-[#13221C] hover:bg-[#0B3C2D]/10 focus:bg-[#0B3C2D]/10 hover:text-[#0B3C2D]"
      } ${inset ? "pl-7" : ""} ${className}`}
    >
      {children}
    </button>
  );
}

function AnimatedCheckIcon() {
  const { checkAnimation } = useContext(AnimateUIContext);
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`w-3.5 h-3.5 text-[#0B3C2D] ${
        checkAnimation === "pop" ? "ui-check-pop" : "ui-check-draw"
      }`}
      aria-hidden="true"
    >
      <path d="M3.2 8.5 6.5 11.8 12.8 4.5" />
    </svg>
  );
}

export function DropdownMenuCheckboxItem({
  className = "",
  checked = false,
  disabled = false,
  onCheckedChange,
  children,
}: {
  className?: string;
  checked?: boolean;
  disabled?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      disabled={disabled}
      data-slot="dropdown-menu-checkbox-item"
      onClick={() => !disabled && onCheckedChange?.(!checked)}
      className={`w-full text-left relative flex items-center gap-2 rounded-lg py-2 pr-8 pl-2.5 text-xs font-semibold text-[#13221C] hover:bg-[#0B3C2D]/10 focus:bg-[#0B3C2D]/10 outline-none select-none transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-45 ${className}`}
    >
      <span className="flex-1 truncate">{children}</span>
      <span
        data-slot="dropdown-menu-checkbox-item-indicator"
        className="absolute right-2.5 flex items-center justify-center pointer-events-none"
      >
        {checked && <AnimatedCheckIcon />}
      </span>
    </button>
  );
}

const RadioGroupContext = createContext<{
  value: string;
  onValueChange?: (value: string) => void;
}>({ value: "" });

export function DropdownMenuRadioGroup({
  value,
  onValueChange,
  children,
}: {
  value: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
}) {
  return (
    <RadioGroupContext.Provider value={{ value, onValueChange }}>
      <div role="radiogroup" data-slot="dropdown-menu-radio-group">
        {children}
      </div>
    </RadioGroupContext.Provider>
  );
}

export function DropdownMenuRadioItem({
  value,
  disabled = false,
  className = "",
  children,
}: {
  value: string;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const { value: selectedValue, onValueChange } = useContext(RadioGroupContext);
  const { setOpen } = useDropdown();
  const isSelected = selectedValue === value;

  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={isSelected}
      disabled={disabled}
      data-slot="dropdown-menu-radio-item"
      onClick={() => {
        if (disabled) return;
        onValueChange?.(value);
        setOpen(false);
      }}
      className={`w-full text-left relative flex items-center gap-2 rounded-lg py-2 pr-8 pl-2.5 text-xs transition-colors outline-none select-none cursor-pointer disabled:pointer-events-none disabled:opacity-45 ${
        isSelected
          ? "bg-[#0B3C2D]/10 text-[#0B3C2D] font-bold"
          : "text-[#13221C] font-semibold hover:bg-[#0B3C2D]/8 focus:bg-[#0B3C2D]/8"
      } ${className}`}
    >
      <span className="flex-1 min-w-0 truncate flex items-center gap-2">{children}</span>
      <span
        data-slot="dropdown-menu-radio-item-indicator"
        className="absolute right-2.5 flex items-center justify-center pointer-events-none"
      >
        {isSelected && <AnimatedCheckIcon />}
      </span>
    </button>
  );
}

export function DropdownMenuSub({ children }: { children: React.ReactNode }) {
  const [subOpen, setSubOpen] = useState(false);
  return (
    <div
      className="relative"
      onMouseEnter={() => setSubOpen(true)}
      onMouseLeave={() => setSubOpen(false)}
      data-open={subOpen ? "true" : undefined}
    >
      {children}
    </div>
  );
}

export function DropdownMenuSubTrigger({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-slot="dropdown-menu-sub-trigger"
      className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold text-[#13221C] hover:bg-[#0B3C2D]/10 select-none cursor-default ${className}`}
    >
      <span className="flex-1">{children}</span>
      <ChevronRight className="w-3.5 h-3.5 ml-auto text-ink-muted" />
    </div>
  );
}

export function DropdownMenuSubContent({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-slot="dropdown-menu-sub-content"
      className={`ml-2 rounded-xl p-1 bg-white/90 backdrop-blur-2xl ring-1 ring-[#0B3C2D]/10 shadow-lg ${className}`}
    >
      {children}
    </div>
  );
}
