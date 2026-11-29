import styles from "./Loader.module.css";

// Generic, content-shape-agnostic loading state — safe to drop into
// any page's content area (shop grid, cart list, a form, an admin
// table, profile panels...) since it doesn't try to mimic any of them.
export default function Loader() {
  return (
    <div className={styles.wrap} role="status" aria-label="Loading">
      <div className={styles.track}>
        <div className={styles.bar} />
      </div>
    </div>
  );
}