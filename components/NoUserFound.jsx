import Link from "next/link";
import styles from "./NoUserFound.module.css";

// query is optional: pass it for a search empty-state (admin user search),
// omit it for a plain "this profile doesn't exist" state.
export default function NoUserFound({
  query,
  actionHref = "/",
  actionLabel = "Back to home",
}) {
  return (
    <div className={styles.wrap}>
      <div className={styles.avatar}>?</div>

      <h2>No user found</h2>

      <p>
        {query ? (
          <>
            We couldn&apos;t find anyone matching <strong>&ldquo;{query}&rdquo;</strong>.
            Check the spelling or try a different name or email.
          </>
        ) : (
          "This account doesn't exist or may have been removed."
        )}
      </p>

      <div className={styles.actions}>
        <Link href={actionHref} className="btnOutline">{actionLabel}</Link>
      </div>
    </div>
  );
}