"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import type { ReactNode } from "react";

interface ModalButton {
  label: string;
  onClick: () => void;
  variant?: "primary" | "secondary" | "danger" | "success";
  disabled?: boolean;
  loading?: boolean;
  loadingText?: string;
  hidden?: boolean;
}

interface CommonModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description?: string;
  children: ReactNode;
  icon?: ReactNode;
  maxWidth?: string;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  closeDisabled?: boolean;
  showCloseButton?: boolean;
  buttons?: ModalButton[];
  contentClassName?: string;
}

const buttonStyles = {
  primary: "bg-blue-600 text-white hover:bg-blue-700",
  secondary: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-100",
  danger: "bg-red-600 text-white hover:bg-red-700",
  success: "bg-green-600 text-white hover:bg-green-700",
};

export default function CommonModal({
  open,
  onClose,
  title,
  description,
  children,
  icon,
  maxWidth = "max-w-md",
  closeOnBackdrop = true,
  closeOnEscape = true,
  closeDisabled = false,
  showCloseButton = false,
  buttons,
  contentClassName = "",
}: CommonModalProps) {
  const [mounted, setMounted] = useState(open);
  const [closing, setClosing] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (open) {
      setMounted(true);
      setClosing(false);
    } else {
      setMounted(false);
      setClosing(false);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [open]);

  const handleClose = useCallback(() => {
    if (closeDisabled || closing || !mounted) return;

    setClosing(true);

    timerRef.current = setTimeout(() => {
      setMounted(false);
      setClosing(false);
      onClose();
    }, 250);
  }, [closeDisabled, closing, mounted, onClose]);

  useEffect(() => {
    if (!mounted || !closeOnEscape) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") handleClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mounted, closeOnEscape, handleClose]);

  useEffect(() => {
    if (!mounted) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mounted]);

  if (!mounted) return null;

  return (
    <div
      className={`fixed inset-0 z-[90] flex items-center justify-center bg-gray-950/50 p-4 backdrop-blur-sm ${
        closing ? "animate-fade-out" : "animate-fade-in"
      }`}
      onClick={() => {
        if (closeOnBackdrop) handleClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? "common-modal-title" : undefined}
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${maxWidth} overflow-hidden rounded-2xl bg-white shadow-2xl ${
          closing ? "animate-slide-down" : "animate-slide-up"
        }`}
      >
        {(title || description || icon || showCloseButton) && (
          <div className="relative p-6">
            {showCloseButton && (
              <button
                type="button"
                onClick={handleClose}
                disabled={closeDisabled}
                aria-label="Close modal"
                className="absolute right-4 top-4 rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            )}

            {icon && (
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                {icon}
              </div>
            )}

            {title && (
              <h2
                id="common-modal-title"
                className="mt-5 text-center text-xl font-semibold text-gray-900"
              >
                {title}
              </h2>
            )}

            {description && (
              <p className="mt-2 text-center text-sm leading-6 text-gray-600">
                {description}
              </p>
            )}
          </div>
        )}

        <div className={`px-6 pb-3 ${contentClassName}`}>{children}</div>
        {buttons && buttons.length > 0 && (
          <div className="flex gap-3 border-t border-gray-100 bg-gray-50 px-6 py-4">
            {buttons
              .filter((button) => !button.hidden)
              .map((button, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={button.onClick}
                  disabled={button.disabled || button.loading}
                  className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    buttonStyles[button.variant || "primary"]
                  }`}
                >
                  {button.loading
                    ? button.loadingText || "Please wait..."
                    : button.label}
                </button>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
