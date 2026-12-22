"use client";
import { useEffect } from "react";
import type { NotificationProps } from "../../types/Components";

/** Shows a toast and requests dismissal after the configured duration. */
export default function Notification({ 
  message, 
  visible, 
  onClose, 
  duration = 3000 
} : NotificationProps) {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [visible, duration, onClose]);

  return (
    <div className={`custom-toast ${visible ? "show" : ""}`}>
      {message}
    </div>
  );
}
