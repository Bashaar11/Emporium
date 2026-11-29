"use client";

import Link from "next/link";
import styles from "./Navbar.module.css";
import { useContext } from "react";
import { AppContext } from "@/store/AppContext";

export default function Navbar() {
  const { userData } = useContext(AppContext);

  if (userData) return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Link href="/" className={styles.logo}>
        <img className={styles.logoImg} src="/favicon.png" alt="logo" />
          Emporium
        </Link>

        <nav className={styles.nav}>
          <Link href="/">Home</Link>
          <Link href="/shop">Shop</Link>
          {/* <Link href="/categories">Categories</Link> */}
        </nav>

        {/* <div className={styles.searchBox}>
          <input type="text" placeholder="Search products" />
        </div> */}

        <div className={styles.icons}>
          {/* <Link href="/search" className={styles.iconLink} aria-label="Search">
            <SearchIcon />
          </Link> */}
          <Link
            href="/wishlist"
            className={styles.iconLink}
            aria-label="Wishlist"
          >
            <HeartIcon />
          </Link>
          <Link href="/cart" className={styles.iconLink} aria-label="Cart">
            <BagIcon />
            {userData.cartLength != 0 && (
              <span className={styles.count}>{userData.cartLength}</span>
            )}
          </Link>
          <Link
            href={userData ? `/profile/${userData._id}` : `/login`}
            className={styles.iconLink}
            aria-label="Account"
          >
            <UserIcon />
          </Link>
        </div>
      </div>
    </header>
  );
}

function SearchIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.6" y2="16.6" />
    </svg>
  );
}
function HeartIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path
        d="M12 21s-7.5-4.6-10-9.2C0.3 8.4 2 5 5.5 5c2 0 3.5 1.2 4.5 2.8C11 6.2 12.5 5 14.5 5 18 5 19.7 8.4 18 11.8 15.5 16.4 8 21 12 21z"
        transform="translate(-0.5)"
      />
    </svg>
  );
}
function BagIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <path d="M6 8h12l-1 12H7L6 8z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
function UserIcon() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20c1.6-3.6 5-5 7.5-5s5.9 1.4 7.5 5" />
    </svg>
  );
}
