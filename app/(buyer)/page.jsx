"use client";

import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { getHomeStoreData } from "./home.actions";
import styles from "./page.module.css";
import Loader from "@/components/Loader";
import { useEffect } from "react";

function ProductGridSection({ title, items, isLoading, isError, emptyText }) {
  return (
    <section className={styles.section}>
      <div className={styles.sectionHead}>
        <h2>{title}</h2>
        <Link href="/shop">View all</Link>
      </div>

      {isLoading ? (
        <div className={styles.productGrid}>
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className={styles.skeleton} />
          ))}
        </div>
      ) : isError || items.length === 0 ? (
        <p className={styles.empty}>{emptyText}</p>
      ) : (
        <div className={styles.productGrid}>
          {items.map((p) => (
            <Link
              href={`/product/${p._id}`}
              key={p._id}
              className={styles.productCard}
            >
              <div className={`media mediaZoom ${styles.productImg}`}>
                <Image
                  src={p.image}
                  alt={p.name}
                  fill
                  sizes="(max-width: 900px) 50vw, 25vw"
                />
                {p.tag && <span className={styles.tag}>{p.tag}</span>}
              </div>
              <h3>{p.name}</h3>
              <span className={styles.price}>${p.price.toFixed(2)}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

export default function HomePage() {
  useEffect(() => {
    document.title = "Emporium — Considered Clothing for Everyday Wear";
  }, []);
  const { data, isLoading, isError } = useQuery({
    queryKey: ["home-store-data"],
    queryFn: getHomeStoreData,
  });

  const trending = data?.trending || [];
  const newArrivals = data?.newArrivals || [];

  if (isLoading) return <Loader />;

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          {/* <p className={styles.kicker}>Autumn Collection</p> */}
          <h1>Clothing built around how you actually live.</h1>
          <p className={styles.sub}>
            Considered fabrics, quiet detailing, and fits that hold up season
            after season.
          </p>
          <Link href="/shop" className="btnPrimary">
            Shop the collection
          </Link>
        </div>

        <div className={`media ${styles.heroImage}`}>
          <Image
            src="/hero-image.jpg"
            alt="Emporium everyday clothing collection"
            fill
            priority
            sizes="(max-width: 900px) 100vw, 52vw"
          />
        </div>
      </section>

      <ProductGridSection
        title="Trending now"
        items={trending}
        isLoading={isLoading}
        isError={isError}
        emptyText="No trending items available right now."
      />

      <ProductGridSection
        title="New arrivals"
        items={newArrivals}
        isLoading={isLoading}
        isError={isError}
        emptyText="No new arrivals right now."
      />

      {/* <section className={styles.section}>
        <div className={styles.sectionHead}>
          <h2>Why shop with us</h2>
        </div>
        <div className={styles.pillarsGrid}>
          <div className={styles.pillarCard}>
            <h3>Everyday construction</h3>
            <p>
              Measured stitching, breathable weaves, and balanced proportions
              made for regular wear.
            </p>
          </div>
          <div className={styles.pillarCard}>
            <h3>Straightforward sizing</h3>
            <p>
              Consistent cuts across pieces and clear variant stock so you can
              order with confidence.
            </p>
          </div>
        </div>
      </section> */}
    </div>
  );
}