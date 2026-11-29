import Link from 'next/link';
import Image from 'next/image';
import styles from './AdminSidebar.module.css';

const links = [
  { href: '/admin/dashboard', label: 'Dashboard' },
  { href: '/admin/products', label: 'Products' },
  // { href: '/admin/categories', label: 'Categories' },
  { href: '/admin/orders', label: 'Orders' },
  // { href: '/admin/users', label: 'Users' },
  // { href: '/admin/analytics', label: 'Analytics' },
  { href: '/admin/drafts', label: 'Drafts' },
];

// active link is hardcoded per-page via the `active` prop for now,
// since there is no routing logic attached to this design.
export default function AdminSidebar({ active }) {
  return (
    <aside className={styles.sidebar}>
      <Link href="/" className={styles.logo}>
        <Image
          src="/favicon.png"
          alt="Emporium logo"
          width={40}
          height={40}
          className={styles.logoImg}
        />
        Emporium
      </Link>
      {/* <span className={styles.tag}>Admin</span> */}

      <nav className={styles.nav}>
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={l.label === active ? styles.active : ''}
          >
            {l.label}
          </Link>
        ))}
      </nav>

      <Link href="/shop" className={styles.exit}>Exit to store</Link>
    </aside>
  );
}