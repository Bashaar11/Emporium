import Link from "next/link";
import styles from "./SigninRequired.module.css";

export default function SignInRequired() {
  return (
    <div className={styles.wrap}>
      <LockIcon />
      <h2>Sign in to view this page</h2>
      <p>Your orders, wishlist and account details are only visible once you&apos;re signed in.</p>
      <div className={styles.actions}>
        <Link href="/login" className="btnPrimary">Sign in</Link>
        <Link href="/register" className="btnOutline">Create an account</Link>
      </div>
    </div>
  );
}

function LockIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="5" y="11" width="14" height="9" rx="1.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}