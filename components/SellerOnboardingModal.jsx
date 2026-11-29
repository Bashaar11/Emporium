"use client";

import { useEffect } from "react";
import styles from "./SellerOnboardingModal.module.css";

// Controlled modal — the parent owns the open/close state:
// <SellerOnboardingModal isOpen={open} onClose={() => setOpen(false)} />
export default function SellerOnboardingModal({ isOpen, onClose, formAction, user }) {
  useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="seller-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <div>
            <h2 id="seller-modal-title">Become a seller</h2>
            <p>Tell us about your shop — you can edit these details anytime.</p>
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <form className={styles.form} action={formAction}>
          <div className="field">
            <label>Store name <span className={styles.inputStar}> *</span></label>
            <input name="store_name" type="text" required placeholder="e.g. Doe & Thread" />
          </div>

          <div className="row2">
            <div className="field">
              <label>Primary category <span className={styles.inputStar}> *</span></label>
              <select name="primary_category" required defaultValue="">
                <option value="" disabled>Select a category</option>
                <option>Womenswear</option>
                <option>Menswear</option>
                <option>Accessories</option>
                <option>Footwear</option>
                <option>Mixed / general</option>
              </select>
            </div>
            <div className="field">
              <label>Payout method <span className={styles.inputStar}> *</span></label>
              <select name="payout_method" required defaultValue="">
                <option value="" disabled>Select a method</option>
                <option>Bank transfer</option>
                <option>PayPal</option>
              </select>
            </div>
          </div>

          <div className="row2">
            <div className="field">
              <label>Contact email  <span className={styles.inputStar}> *</span></label>
              <input name="store_email" type="email" defaultValue={user.email} required placeholder="you@example.com" />
            </div>
            <div className="field">
              <label>Phone number</label>
              <input name="phone" type="tel" placeholder="+1 415 555 0192" />
            </div>
          </div>

          <div className="field">
            <label>Shop bio</label>
            <textarea name="bio" placeholder="A couple of sentences about what you sell." />
          </div>

          {/* <div className="field">
            <label>Business or tax ID (optional)</label>
            <input type="text" placeholder="For registered businesses only" />
          </div> */}

          {/* <div className={styles.sellerType}>
            <label className={styles.radioCard}>
              <input type="radio" name="sellerType" defaultChecked />
              <span>
                <strong>Individual seller</strong>
                <em>Selling personal items casually</em>
              </span>
            </label>
            <label className={styles.radioCard}>
              <input type="radio" name="sellerType" />
              <span>
                <strong>Registered business</strong>
                <em>Selling as a company or brand</em>
              </span>
            </label>
          </div> */}

          <label className={`checkRow ${styles.terms}`}>
            <input type="checkbox" name="agree" required />
            I agree to Emporium&apos;s Seller Policies and Payout Terms
          </label>
        <div className={styles.footer}>
          <button type="button" className="btnGhost" onClick={onClose}>Cancel</button>
          <button type="submit" className="btnPrimary">Create seller account</button>
        </div>
        </form>

      </div>
    </div>
  );
}