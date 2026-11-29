"use client";
import { useParams } from "next/navigation";
import AdminSidebar from "@/components/AdminSidebar";
import Loader from "@/components/Loader";
import Link from "next/link";
import Image from "next/image";
import SignInRequired from "@/components/SigninRequired";
import SellerOnly from "@/components/SellerOnly";
import styles from "./page.module.css";
import { AppContext } from "@/store/AppContext";
import { useContext, useEffect } from "react";
import { getProductDetails } from "../products.actions";
import { useQuery } from "@tanstack/react-query";

export default function ProductDetailsPage() {
  const params = useParams();
  const productId = params.id;

  const { userData, isUserLoading, isUserError, userToken } =
    useContext(AppContext);

  const {
    data: product,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["productDetails", productId, userToken],
    queryFn: () => getProductDetails(productId),
  });

  useEffect(() => {
    document.title = `${product?.name ? `Edit ${product.name}` : "Edit Product"} | Emporium Seller`;
  }, [product?.name]);

  if (isUserLoading || isLoading) return <Loader />;
  if (isUserError || isError) return <SignInRequired />;
  if (userData?.role == "buyer") return <SellerOnly />;
  if (!product) return <Loader />;

  return (
    <div className={styles.shell}>
      <AdminSidebar active="products" />

      <main className={styles.main}>
        <div className={styles.headerRow}>
          <Link href="/admin/products" className={styles.backLink}>
            &larr; Back to Products
          </Link>
          <span className={`badge badgeSuccess`}>{product.status}</span>
        </div>

        <div className={styles.pageTitle}>
          <h1>{product.name}</h1>
          <p className={styles.subtext}>Product ID: {product._id}</p>
        </div>

        <div className={styles.contentGrid}>
          {/* Main Visual & Description */}
          <div className={styles.card}>
            <h3>Overview</h3>
            <div className={styles.overviewRow}>
              {/* Positioned thumbnail box required for next/image fill */}
              <div className={styles.productImgBox}>
                <Image
                  src={product.image || "/placeholder.jpg"}
                  alt={product.name}
                  fill
                  sizes="100px"
                  className={styles.productImg}
                />
              </div>
              <div>
                <p className={styles.label}>Category</p>
                <p className={styles.value}>{product.category}</p>

                <p className={styles.label}>Price</p>
                <p className={styles.value}>${product.price}</p>

                <p className={styles.label}>Total Inventory</p>
                <p className={styles.value}>
                  {product.totalStock} units available
                </p>
              </div>
            </div>

            <div className={styles.descSection}>
              <p className={styles.label}>Description</p>
              <p className={styles.descText}>{product.description}</p>
            </div>
          </div>

          {/* Color & Size Variant Matrix */}
          <div className={styles.card}>
            <h3>Variant Breakdown (Stock Matrix)</h3>
            <div className={styles.variantsList}>
              {product.stock?.map((variant, index) => (
                <div key={index} className={styles.variantGroup}>
                  <div className={styles.colorHeader}>
                    <span
                      className={styles.colorDot}
                      style={{ backgroundColor: variant.colorHex || "#ccc" }}
                    />
                    <strong>{variant.colorName}</strong>
                  </div>
                  <div className={styles.sizePills}>
                    {variant.sizes.map((s, sIdx) => (
                      <span key={sIdx} className={styles.sizePill}>
                        Size <strong>{s.size}</strong>: {s.quantity} left
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Dynamic Reviews Section */}
        <div className={styles.reviewsCard}>
          <div className={styles.reviewsHeader}>
            <h3>Customer Reviews</h3>
            <span className={styles.reviewCount}>
              {product.reviews?.length || 0} Total
            </span>
          </div>

          {!product.reviews || product.reviews.length === 0 ? (
            <p className={styles.noReviews}>No reviews for this product yet.</p>
          ) : (
            <div className={styles.reviewsList}>
              {product.reviews.map((rev, idx) => (
                <div key={rev._id || idx} className={styles.reviewItem}>
                  <div className={styles.reviewTopRow}>
                    <span className={styles.reviewerName}>
                      {rev.user?.name || rev.userName || "Verified Customer"}
                    </span>
                    <div className={styles.ratingBadge}>
                      ★ {rev.rating} / 5
                    </div>
                  </div>
                  <p className={styles.reviewText}>
                    {rev.review || "No written review provided."}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}