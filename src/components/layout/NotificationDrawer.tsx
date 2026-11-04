"use client";

import { useEffect, useState } from "react";
import {
  Bell,
  X,
  FileText,
  CheckCircle,
  AlertCircle,
  Info,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

interface Notification {
  id: number;
  title: string;
  description: string;
  time: string;
  type: "success" | "warning" | "info";
  unread: boolean;
}

const initialNotifications: Notification[] = [
  {
    id: 1,
    title: "Application submitted",
    description: "Your SP application has been submitted successfully.",
    time: "10 minutes ago",
    type: "success",
    unread: true,
  },
  {
    id: 2,
    title: "Document verification",
    description: "Your submitted documents are currently under verification.",
    time: "2 hours ago",
    type: "info",
    unread: true,
  },
  {
    id: 3,
    title: "Profile updated",
    description: "Your employee profile was updated successfully.",
    time: "Yesterday",
    type: "success",
    unread: false,
  },
  {
    id: 4,
    title: "New announcement",
    description:
      "Please check the latest announcement from the administration.",
    time: "2 days ago",
    type: "warning",
    unread: false,
  },
];

const notificationIcons = {
  success: CheckCircle,
  warning: AlertCircle,
  info: Info,
};

export default function NotificationDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState(initialNotifications);

  const unreadCount = notifications.filter(
    (notification) => notification.unread,
  ).length;

  useEffect(() => {
    if (!isOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  function markAllAsRead() {
    setNotifications((current) =>
      current.map((notification) => ({
        ...notification,
        unread: false,
      })),
    );
  }

  function markAsRead(id: number) {
    setNotifications((current) =>
      current.map((notification) =>
        notification.id === id
          ? { ...notification, unread: false }
          : notification,
      ),
    );
  }

  return (
    <>
      {/* Notification button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={`Notifications, ${unreadCount} unread`}
        aria-expanded={isOpen}
        className="relative rounded-lg p-2 text-muted transition hover:bg-secondary"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-semibold text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Drawer and backdrop */}
      {/* Animated drawer and backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 z-50"
            initial="closed"
            animate="open"
            exit="closed"
          >
            {/* Backdrop */}
            <motion.button
              type="button"
              aria-label="Close notifications"
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 h-full w-full cursor-default bg-black/30"
              variants={{
                closed: { opacity: 0 },
                open: { opacity: 1 },
              }}
              transition={{ duration: 0.25 }}
            />

            {/* Right drawer */}
            <motion.aside
              role="dialog"
              aria-modal="true"
              aria-labelledby="notification-title"
              className="absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-card shadow-2xl"
              variants={{
                closed: { x: "100%" },
                open: { x: 0 },
              }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 32,
                mass: 0.8,
              }}
            >
              {/* Drawer header */}
<div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-5">
  <div>
    <h2
      id="notification-title"
      className="text-lg font-semibold text-foreground"
    >
      Notifications
    </h2>
    <p className="mt-1 text-xs text-muted">
      You have {unreadCount} unread notifications
    </p>
  </div>

  <button
    type="button"
    onClick={() => setIsOpen(false)}
    aria-label="Close notifications"
    className="rounded-lg p-2 text-muted transition hover:bg-secondary hover:text-foreground"
  >
    <X size={20} />
  </button>
</div>

{/* Actions */}
<div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-3">
  <span className="text-sm font-medium text-foreground">
    Recent activity
  </span>

  {unreadCount > 0 && (
    <button
      type="button"
      onClick={markAllAsRead}
      className="text-xs font-medium text-primary transition hover:underline"
    >
      Mark all as read
    </button>
  )}
</div>

{/* Notification list */}
<div className="min-h-0 flex-1 overflow-y-auto">
  {notifications.length > 0 ? (
    notifications.map((notification) => {
      const Icon = notificationIcons[notification.type];

      return (
        <button
          key={notification.id}
          type="button"
          onClick={() => markAsRead(notification.id)}
          className={`flex w-full gap-4 border-b border-border px-6 py-5 text-left transition hover:bg-secondary/60 ${
            notification.unread ? "bg-secondary/30" : ""
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
            <Icon size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-foreground">
                {notification.title}
              </p>

              {notification.unread && (
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />
              )}
            </div>

            <p className="mt-1 text-sm leading-5 text-muted">
              {notification.description}
            </p>

            <p className="mt-2 text-xs text-muted">
              {notification.time}
            </p>
          </div>
        </button>
      );
    })
  ) : (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <Bell size={32} className="text-muted" />
      <p className="mt-3 text-sm font-medium text-foreground">
        No notifications
      </p>
      <p className="mt-1 text-xs text-muted">
        You're all caught up!
      </p>
    </div>
  )}
</div>

{/* Footer */}
<div className="shrink-0 border-t border-border px-6 py-4">
  <p className="text-center text-xs text-muted">
    Showing your recent notifications
  </p>
</div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
