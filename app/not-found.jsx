'use client'
import Link from "next/link";
import styles from "./not-found.module.css";
import { useRouter } from "next/navigation";

export default function NotFound() {
  const router = useRouter()
  return (
    <>
      <div className={styles.wrap}>
        <div className="container">
          <div className={styles.content}>
            <HangerIcon />
            <span className={styles.code}>404</span>
            <h1>This page has left the collection.</h1>
            <p>The page you&apos;re looking for was moved, sold out, or never existed.</p>
            <div className={styles.actions}>
              <button onClick={() => router.back()} className="btnPrimary">Go back</button>
              <Link href="/shop" className="btnOutline">Browse the shop</Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

function HangerIcon() {
  return (
    <svg width="56" height="56" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="1.4" className={styles.icon}>
      <circle cx="32" cy="10" r="4" />
      <path d="M32 14v6" />
      <path d="M32 20c-3 0-5 2-5 2L6 36c-2 1.4-2 4.4 1 5.6C12 43.6 21 46 32 46s20-2.4 25-4.4c3-1.2 3-4.2 1-5.6L37 22s-2-2-5-2z" />
      <path d="M16 40h32" />
    </svg>
  );
}