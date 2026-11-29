'use client'

import Link from "next/link";
import styles from "./SellerOnly.module.css";
import SellerOnboardingModal from "./SellerOnboardingModal";
import { useState } from "react";

export default function SellerOnly() {
  
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div className={styles.wrap}>
      <SellerOnboardingModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
      <StoreIcon />
      <h2>This page is for sellers only</h2>
      <p>Open a seller account to manage listings, track orders and view payouts.</p>
      <div className={styles.actions}>
        <div onClick={() => setIsModalOpen(true)} className="btnPrimary">Become a seller</div>
        <Link href="/shop" className="btnOutline">Back to shop</Link>
      </div>
    </div>
  );
}

function StoreIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <path d="M4 9l1.2-4.5A1 1 0 0 1 6.2 4h11.6a1 1 0 0 1 1 .75L20 9" />
      <path d="M4 9a2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0 2.5 2.5 0 0 0 5 0" />
      <path d="M5 9v9a1 1 0 0 0 1 1h3v-5h6v5h3a1 1 0 0 0 1-1V9" />
    </svg>
  );
}