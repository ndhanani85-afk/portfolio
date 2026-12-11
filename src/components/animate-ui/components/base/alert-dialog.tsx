"use client";

import * as React from "react";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";

interface AlertDialogContextType {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

const AlertDialogContext = createContext<AlertDialogContextType | null>(null);

export interface AlertDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export const AlertDialog = ({
  open: controlledOpen,
  onOpenChange,
  children,
}: AlertDialogProps) => {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (value: boolean | ((prev: boolean) => boolean)) => {
      const next = typeof value === "function" ? value(open) : value;
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, open, onOpenChange]
  );

  return (
    <AlertDialogContext.Provider value={{ open, setOpen }}>
      {children}
    </AlertDialogContext.Provider>
  );
};

export const useAlertDialog = () => {
  const context = useContext(AlertDialogContext);
  if (!context) {
    throw new Error("AlertDialog components must be used within an AlertDialog");
  }
  return context;
};

export interface AlertDialogTriggerProps {
  children?: React.ReactNode;
  render?: React.ReactNode;
}

export const AlertDialogTrigger = ({
  children,
  render,
}: AlertDialogTriggerProps) => {
  const { setOpen } = useAlertDialog();

  if (render && React.isValidElement(render)) {
    const elem = render as React.ReactElement<{
      onClick?: (e: React.MouseEvent) => void;
      children?: React.ReactNode;
    }>;
    return React.cloneElement(elem, {
      onClick: (e: React.MouseEvent) => {
        elem.props?.onClick?.(e);
        setOpen(true);
      },
      children: elem.props?.children ?? children,
    });
  }

  return (
    <button type="button" onClick={() => setOpen(true)}>
      {children}
    </button>
  );
};

export const AlertDialogPortal = ({ children }: { children: React.ReactNode }) => (
  <>{children}</>
);

export const AlertDialogOverlay = ({
  className = "",
  closing = false,
  onClick,
}: {
  className?: string;
  closing?: boolean;
  onClick?: () => void;
}) => (
  <div
    data-slot="alert-dialog-overlay"
    onClick={onClick}
    style={{
      animation: `${closing ? "ui-backdrop-out" : "ui-backdrop-in"} 0.24s cubic-bezier(0.16, 1, 0.3, 1) forwards`,
    }}
    className={`fixed inset-0 bg-[#13221C]/35 supports-[backdrop-filter]:backdrop-blur-xs transition-opacity ${className}`}
  />
);

export interface AlertDialogPopupProps {
  from?: "bottom" | "center" | "top" | "left" | "right";
  size?: "default" | "sm";
  className?: string;
  children: React.ReactNode;
}

export const AlertDialogPopup = ({
  from = "top",
  size = "default",
  className = "",
  children,
}: AlertDialogPopupProps) => {
  const { open, setOpen } = useAlertDialog();
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      document.body.style.overflow = "hidden";
      const raf = requestAnimationFrame(() => {
        setClosing(false);
        setRendered(true);
        popupRef.current?.focus();
      });
      return () => cancelAnimationFrame(raf);
    }
    if (rendered) {
      document.body.style.overflow = "";
      const raf = requestAnimationFrame(() => {
        setClosing(true);
      });
      const timer = setTimeout(() => {
        setRendered(false);
        setClosing(false);
        previousFocusRef.current?.focus?.();
      }, 220);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    }
  }, [open, rendered]);

  useEffect(() => {
    if (!rendered) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [rendered, setOpen]);

  if (!rendered && !open) return null;

  const animName = closing ? `ui-popup-out-${from}` : `ui-popup-in-${from}`;
  const animDuration = closing ? "0.2s" : "0.3s";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <AlertDialogOverlay closing={closing} onClick={() => setOpen(false)} />

      <div
        ref={popupRef}
        tabIndex={-1}
        role="alertdialog"
        aria-modal="true"
        data-slot="alert-dialog-content"
        data-size={size}
        style={{
          animation: `${animName} ${animDuration} cubic-bezier(0.16, 1, 0.3, 1) forwards`,
        }}
        className={`relative z-10 w-full ${
          size === "sm" ? "max-w-xs" : "max-w-sm sm:max-w-md"
        } bg-white/95 backdrop-blur-xl rounded-3xl p-6 sm:p-8 shadow-2xl ring-1 ring-[#0B3C2D]/10 border border-[#E4DDD0] text-center overflow-hidden outline-none ${className}`}
      >
        {children}
      </div>
    </div>
  );
};

export const AlertDialogContent = AlertDialogPopup;

export const AlertDialogMedia = ({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <div
    data-slot="alert-dialog-media"
    className={`bg-[#F8F4EE] mb-2 inline-flex size-11 items-center justify-center rounded-xl mx-auto ${className}`}
  >
    {children}
  </div>
);

export const AlertDialogHeader = ({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <div data-slot="alert-dialog-header" className={`space-y-2 mb-5 ${className}`}>
    {children}
  </div>
);

export const AlertDialogTitle = ({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <h2
    data-slot="alert-dialog-title"
    className={`text-xl sm:text-2xl font-black text-[#13221C] tracking-tight ${className}`}
  >
    {children}
  </h2>
);

export const AlertDialogDescription = ({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <p
    data-slot="alert-dialog-description"
    className={`text-xs sm:text-sm text-[#5E5852] leading-relaxed ${className}`}
  >
    {children}
  </p>
);

export const AlertDialogFooter = ({
  className = "",
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => (
  <div
    data-slot="alert-dialog-footer"
    className={`flex flex-col-reverse sm:flex-row items-center justify-center gap-2.5 mt-6 pt-2 ${className}`}
  >
    {children}
  </div>
);

export const AlertDialogCancel = ({
  className = "",
  variant = "outline",
  size = "md",
  children,
  onClick,
}: {
  className?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  children: React.ReactNode;
  onClick?: () => void;
}) => {
  const { setOpen } = useAlertDialog();
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      data-slot="alert-dialog-cancel"
      onClick={() => {
        onClick?.();
        setOpen(false);
      }}
      className={`w-full sm:w-auto px-5 py-2.5 rounded-2xl border border-[#E4DDD0] bg-[#FAF8F5] hover:bg-[#EDE7DA] text-[#5E5852] text-xs sm:text-sm font-bold cursor-pointer ${className}`}
    >
      {children}
    </Button>
  );
};

export const AlertDialogAction = ({
  className = "",
  variant = "default",
  size = "md",
  children,
  onClick,
}: {
  className?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  children: React.ReactNode;
  onClick?: () => void;
}) => {
  const { setOpen } = useAlertDialog();
  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      data-slot="alert-dialog-action"
      onClick={() => {
        onClick?.();
        setOpen(false);
      }}
      className={`w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-[#0B3C2D] hover:bg-[#07291f] text-white text-xs sm:text-sm font-bold shadow-md cursor-pointer ${className}`}
    >
      {children}
    </Button>
  );
};

export interface BaseAlertDialogDemoProps {
  from?: AlertDialogPopupProps["from"];
}

export const BaseAlertDialogDemo = ({ from = "top" }: BaseAlertDialogDemoProps) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger>
        <Button variant="outline">Open Dialog</Button>
      </AlertDialogTrigger>
      <AlertDialogPopup from={from} className="sm:max-w-[425px]">
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete your
            account and remove your data from our servers.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogPopup>
    </AlertDialog>
  );
};
