"use client";

import { useEffect, useState } from "react";
import styles from "./Modals.module.css";
import { FaRegEye, FaRegEyeSlash } from "react-icons/fa6";

export function ChangePasswordModal({ isOpen, onClose, handleSubmit, isPending }) {
//   const [state, formAction, isPending] = useActionState(changePassword, null);
  const [isVisible1, setIsVisible1] = useState(false);
  const [isVisible2, setIsVisible2] = useState(false);
  const [isVisible3, setIsVisible3] = useState(false);

    useEffect(() => {
      if (!isOpen) return;
      // document.body.style.overflow = "hidden";
      const onKey = (e) => e.key === "Escape" && onClose();
      window.addEventListener("keydown", onKey);
      return () => {
        // document.body.style.overflow = "";
        window.removeEventListener("keydown", onKey);
      };
    }, [isOpen, onClose]);

  if (!isOpen) return null;

    // if (state && state.success) {
    //   toast.success(state.message);
    // } else if (state && !state.success) {
    //   toast.error(state.message);
    // }

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
        <h2 className={styles.title}>Change Password</h2>
        <p className={styles.subtitle}>Ensure your account remains secure.</p>

        {/* {state && <div className={styles.errorBanner}>{state.message}</div>} */}

        <form action={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label>Current password</label>
            <div className={styles.inputWrapper}>
              <input
                className={styles.inputField}
                name="old_password"
                type={isVisible1 ? "text" : "password"}
                required
              />
              {isVisible1 ? (
                <FaRegEyeSlash
                  className={styles.inputEye}
                  onClick={() => setIsVisible1(!isVisible1)}
                />
              ) : (
                <FaRegEye
                  className={styles.inputEye}
                  onClick={() => setIsVisible1(!isVisible1)}
                />
              )}
            </div>
          </div>

          <div className={styles.field}>
            <label>New password</label>
            <div className={styles.inputWrapper}>
              <input
                className={styles.inputField}
                name="new_password"
                type={isVisible2 ? "text" : "password"}
                required
              />
              {isVisible2 ? (
                <FaRegEyeSlash
                  className={styles.inputEye}
                  onClick={() => setIsVisible2(!isVisible2)}
                />
              ) : (
                <FaRegEye
                  className={styles.inputEye}
                  onClick={() => setIsVisible2(!isVisible2)}
                />
              )}
            </div>
          </div>

          <div className={styles.field}>
            <label>Confirm new password</label>
            <div className={styles.inputWrapper}>
              <input
                className={styles.inputField}
                name="confirm_password"
                type={isVisible3 ? "text" : "password"}
                required
              />
              {isVisible3 ? (
                <FaRegEyeSlash
                  className={styles.inputEye}
                  onClick={() => setIsVisible3(!isVisible3)}
                />
              ) : (
                <FaRegEye
                  className={styles.inputEye}
                  onClick={() => setIsVisible3(!isVisible3)}
                />
              )}
            </div>
          </div>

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
              type="submit"
              className="btnPrimary btnSm"
              disabled={isPending}
            >
              {isPending ? "Updating..." : "Update password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
