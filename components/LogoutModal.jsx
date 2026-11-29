"use client";

import { useEffect, useTransition } from "react";
import styles from "./LogoutModal.module.css";

export default function LogoutModal({ isOpen, onClose, onConfirm }) {
  const [isPending, startTransition] = useTransition();

  // Close on ESC key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleLogout = () => {
    startTransition(async () => {
      await onConfirm();
    });
  };

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div 
        className={styles.modal} 
        onClick={(e) => e.stopPropagation()} 
        role="dialog"
        aria-modal="true"
      >
        <button 
          className={styles.closeBtn} 
          onClick={onClose}
          aria-label="Close modal"
        >
          ✕
        </button>

        <h3 className={styles.title}>Confirm Logout</h3>
        <p className={styles.description}>
          Are you sure you want to log out of Emporium? You will need to sign back in to access your orders and listings.
        </p>

        <div className={styles.actions}>
          <button 
            type="button" 
            onClick={onClose} 
            className="btnOutline btnSm"
            disabled={isPending}
          >
            Cancel
          </button>
          <button 
            type="button" 
            onClick={handleLogout} 
            className="btnPrimary btnSm"
            disabled={isPending}
          >
            {isPending ? "Logging out..." : "Log out"}
          </button>
        </div>
      </div>
    </div>
  );
}