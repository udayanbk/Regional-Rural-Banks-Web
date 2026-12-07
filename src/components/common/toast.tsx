
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
  useEffect,
} from "react";

import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Info,
  X,
} from "lucide-react";

export type ToastType = "success" | "error" | "warning" | "info";

type ToastOptions = {
  title?: string;
  duration?: number;
};

type ToastItem = {
  id: number;
  type: ToastType;
  title: string;
  message: string;
  duration: number;
};

type ToastContextType = {
  showToast: (
    type: ToastType,
    message: string,
    options?: ToastOptions
  ) => void;
  success: (message: string, options?: ToastOptions) => void;
  error: (message: string, options?: ToastOptions) => void;
  warning: (message: string, options?: ToastOptions) => void;
  info: (message: string, options?: ToastOptions) => void;
  dismiss: (id: number) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

const toastConfig = {
  success: {
    title: "Success",
    icon: CheckCircle2,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    progress: "bg-emerald-500",
  },
  error: {
    title: "Something went wrong",
    icon: XCircle,
    color: "text-red-600",
    bg: "bg-red-50",
    border: "border-red-200",
    progress: "bg-red-500",
  },
  warning: {
    title: "Warning",
    icon: AlertTriangle,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    progress: "bg-amber-500",
  },
  info: {
    title: "Information",
    icon: Info,
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "border-blue-200",
    progress: "bg-blue-500",
  },
};

function ToastCard({
  toast,
  onClose,
}: {
  toast: ToastItem;
  onClose: () => void;
}) {
  const config = toastConfig[toast.type];
  const Icon = config.icon;
  useEffect(() => {
  if (toast.duration <= 0) return;

  const timer = window.setTimeout(onClose, toast.duration);

  return () => window.clearTimeout(timer);
}, [toast.id, toast.duration, onClose]);

  const progressStyle: CSSProperties = {
    animationDuration: `${toast.duration}ms`,
  };

  return (
    <div
      role={toast.type === "error" ? "alert" : "status"}
      aria-live={toast.type === "error" ? "assertive" : "polite"}
      className={`toast-enter relative w-full overflow-hidden rounded-xl border bg-white shadow-lg ${config.border}`}
    >
      <div className="flex items-start gap-3 p-4">
        <div className={`mt-0.5 rounded-full p-2 ${config.bg} ${config.color}`}>
          <Icon size={21} strokeWidth={2.2} />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-gray-900">
            {toast.title}
          </p>

          <p className="mt-1 break-words text-sm leading-5 text-gray-600">
            {toast.message}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="rounded-md p-1 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
        >
          <X size={18} />
        </button>
      </div>

      {toast.duration > 0 && (
        <div className="h-1 w-full bg-gray-100">
          <div
            className={`toast-progress h-full ${config.progress}`}
            style={progressStyle}
          />
        </div>
      )}
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((previous) => previous.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (
      type: ToastType,
      message: string,
      options: ToastOptions = {}
    ) => {
      const id = ++nextId.current;

      const titles = {
        success: "Success",
        error: "Something went wrong",
        warning: "Warning",
        info: "Information",
      };

      const newToast: ToastItem = {
        id,
        type,
        title: options.title || titles[type],
        message,
        duration: options.duration ?? 4500,
      };

      setToasts((previous) => [...previous.slice(-3), newToast]);
    },
    []
  );

  const success = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast("success", message, options),
    [showToast]
  );

  const error = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast("error", message, options),
    [showToast]
  );

  const warning = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast("warning", message, options),
    [showToast]
  );

  const info = useCallback(
    (message: string, options?: ToastOptions) =>
      showToast("info", message, options),
    [showToast]
  );

  return (
    <ToastContext.Provider
      value={{ showToast, success, error, warning, info, dismiss }}
    >
      {children}

      <div className="pointer-events-none fixed right-4 top-4 z-[9999] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-3 sm:right-6 sm:top-6">
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastCard
              toast={toast}
              onClose={() => dismiss(toast.id)}
            />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used inside ToastProvider");
  }

  return context;
}
