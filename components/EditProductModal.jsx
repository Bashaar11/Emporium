"use client";
import styles from "./EditProductModal.module.css";

export default function EditProductModal({ isOpen, product, onClose }) {
  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <h3>Edit Product Quick View</h3>
          <button type="button" className={styles.closeBtn} onClick={onClose}>
            &times;
          </button>
        </div>

        <div className={styles.body}>
          <div className={styles.inputGroup}>
            <label>Product Name</label>
            <input type="text" defaultValue={product?.name || ""} className={styles.inputField} />
          </div>

          <div className={styles.rowInputs}>
            <div className={styles.inputGroup}>
              <label>Price ($)</label>
              <input type="number" defaultValue={product?.price || 0} className={styles.inputField} />
            </div>
            <div className={styles.inputGroup}>
              <label>Status</label>
              <select defaultValue={product?.status || "active"} className={styles.inputField}>
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="sold">Sold</option>
              </select>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button type="button" className={styles.cancelBtn} onClick={onClose}>
            Cancel
          </button>
          <button type="button" className={styles.saveBtn} onClick={onClose}>
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
}