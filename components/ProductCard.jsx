"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "./ProductCard.module.css";

export default function ProductCard({ product, addToCart, addToWishlist }) {
  const imageSrc =
    typeof product.image === "string" && product.image.trim() !== ""
      ? product.image
      : "/placeholder.jpg";

  return (
    <div className={styles.card}>
      <div className={styles.imageContainer}>
        <Image
          src={imageSrc}
          alt={product.name || "Product image"}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className={styles.image}
        />
        {product.totalStock <= 0 && <span className={styles.badge}>Sold Out</span>}

        {/* Quick Wishlist Icon */}
        <button
          onClick={addToWishlist}
          type="button"
          className={styles.wishlistIconBtn}
          title="Add to Wishlist"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>

        <div className={styles.overlay}>
          <Link
            target="_blank"
            href={`/product/${product._id}`}
            className={styles.quickViewBtn}
          >
            Quick View
          </Link>
        </div>
      </div>

      <div className={styles.info}>
        <div className={styles.headerRow}>
          <h3 className={styles.title}>
            <Link href={`/product/${product._id}`}>{product.name}</Link>
          </h3>
          <span className={styles.price}>${product.price}</span>
        </div>

        <div className={styles.metaRow}>
          <span className={styles.category}>{product.category}</span>

          {/* Color Preview Swatches */}
          {product.colors?.length > 0 && (
            <div className={styles.colorDots}>
              {product.colors.slice(0, 3).map((c, idx) => (
                <span
                  key={c._id || idx}
                  className={styles.dot}
                  style={{ backgroundColor: c.hex }}
                  title={c.color}
                />
              ))}
              {product.colors.length > 3 && (
                <span className={styles.moreCount}>
                  +{product.colors.length - 3}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Direct Action Row */}
        <div className={styles.cardActions}>
          <button
            onClick={
              product.totalStock > 0
                ? () => addToCart(product)
                : () => {
                    return;
                  }
            }
            type="button"
            className={styles.addToCartCardBtn}
            disabled={product.totalStock <= 0}
          >
            {product.totalStock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>
        </div>
      </div>
    </div>
  );
}