import Link from "next/link";
import Image from "next/image";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className={styles.brand}>
          <Link href="/" className={styles.logo}>
            <Image
              src="/favicon.png"
              alt="Emporium logo"
              width={36}
              height={36}
              className={styles.logoImg}
            />
            Emporium
          </Link>
          <p>Considered clothing for everyday wear, made to outlast the season.</p>
        </div>

        <div className={styles.col}>
          <h4>Shop</h4>
          <Link href="/shop">All Products</Link>
          <Link href="/wishlist">Wishlist</Link>
          <Link href="/cart">Cart</Link>
        </div>

        <div className={styles.col}>
          <h4>Account</h4>
          <Link href="/profile">Profile</Link>
          <Link href="/orders">Order History</Link>
          <Link href="/addresses">Addresses</Link>
          <Link href="/checkout">Checkout</Link>
          <Link href="/login">Sign In</Link>
          <Link href="/register">Create Account</Link>
        </div>
      </div>

      <div className={styles.bottom}>
        <span>© 2026 Emporium. All rights reserved.</span>
      </div>
    </footer>
  );
}