"use client";
import styles from "./ConfirmPopup.module.css";

export default function ConfirmPopup({
  status = "Delivered",
  oldStatus = "Processing",
  isOpen,
  onClose,
  onConfirm
}) {
  return (
    <>
      {/* <button type="button" className={styles.triggerBtn} onClick={handleOpen}>
        {triggerButtonText}
      </button> */}

      {isOpen && (
        <div className={styles.overlay} onClick={onClose}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.header}>
              <h3>Confirm Status Change</h3>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={onClose}
              >
                &times;
              </button>
            </div>

            <div className={styles.body}>
              <p>
                Are you sure you want to change the status of this order from{" "}
                {oldStatus} to {status}?
              </p>
            </div>

            <div className={styles.footer}>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.confirmBtn}
                onClick={() => onConfirm()}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
