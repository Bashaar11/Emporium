"use client";

import { useEffect, useState } from "react";
import styles from "./loading.module.css";

// keeps the preloader visible for at least this long so the animation
// never just flashes, even on a fast connection
const MIN_VISIBLE_MS = 1100;

export default function Loading() {
  const [hidden, setHidden] = useState(false);
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    const start = Date.now();
    const finish = () => {
      const wait = Math.max(MIN_VISIBLE_MS - (Date.now() - start), 0);
      setTimeout(() => setHidden(true), wait);
    };

    if (document.readyState === "complete") {
      finish();
    } else {
      window.addEventListener("load", finish);
      return () => window.removeEventListener("load", finish);
    }
  }, []);

  useEffect(() => {
    document.body.style.overflow = mounted && !hidden ? "hidden" : "";
    if (!hidden) return;
    const t = setTimeout(() => setMounted(false), 700);
    return () => clearTimeout(t);
  }, [hidden, mounted]);

  if (!mounted) return null;

  return (
    <div className={`${styles.preloader} ${hidden ? styles.hide : ""}`} aria-hidden={hidden}>
      <div className={styles.inner}>
        <span className={styles.logo}>Emporium</span>
        <div className={styles.track}>
          <div className={styles.bar} />
        </div>
      </div>
    </div>
  );
}