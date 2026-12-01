"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import styles from "./page.module.css";
import { getProductById, increasePopularity } from "./productDetails.actions";
import { useQuery } from "@tanstack/react-query";
import Loader from "@/components/Loader";
import { toast } from "sonner";
import { addToWishlist, addToCart } from "../../shop/shop.actions";
import { AppContext } from "@/store/AppContext";
import { useContext, useEffect, useState } from "react";

function getSafeImageSrc(src, fallback = "/placeholder.jpg") {
  if (typeof src !== "string") return fallback;
  const trimmed = src.trim();
  if (!trimmed) return fallback;
  if (
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed;
  }
  return `/${trimmed}`;
}

export default function ProductDetails() {
  const router = useRouter();
  const { id } = useParams();
  const { setUserToken, setCheckoutItems } = useContext(AppContext);

  const getProduct = async () => {
    const clientSideUser = await getProductById(id);
    return clientSideUser;
  };

  const { data, isLoading, isError } = useQuery({
    queryKey: [id, "product"],
    queryFn: getProduct,
    gcTime: Infinity,
  });

  const { seller, product } = data || {};
  const stockVariants = product?.stock || [];

  const [sellerImgError, setSellerImgError] = useState(false);

  useEffect(() => {
    setSellerImgError(false);
  }, [seller?.profilePic]);

  useEffect(() => {
    document.title = `${product?.name || "Product Details"} | Emporium`;
  }, [product?.name]);

  // Variant selection states
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);

  // Sync default selection when product data finishes loading
  useEffect(() => {
    if (stockVariants.length > 0) {
      const firstVariant = stockVariants[0];
      setSelectedColor({
        colorName: firstVariant.colorName,
        colorHex: firstVariant.colorHex,
      });

      const availableSizeObj =
        firstVariant.sizes?.find((s) => s.quantity > 0) ||
        firstVariant.sizes?.[0];
      if (availableSizeObj) {
        setSelectedSize(availableSizeObj.size);
      }
    }
  }, [data]);

  useEffect(() => {
    const handlePopularityIncrement = async () => {
      await increasePopularity(id);
    };
    handlePopularityIncrement();
  }, [id]);

  if (isLoading) return <Loader />;
  if (isError || !product) return null;

  const mainImageSrc = getSafeImageSrc(product.image, "/placeholder.jpg");
  const sellerAvatarSrc = getSafeImageSrc(seller?.profilePic, "/placeholder.jpg");
  const sellerDisplayName =
    `${seller?.firstName || ""} ${seller?.lastName || ""}`.trim() ||
    "Verified Seller";
  const sellerInitial = sellerDisplayName.charAt(0).toUpperCase() || "S";

  // Variant helper computations
  const currentVariant = stockVariants.find(
    (v) =>
      v.colorName === selectedColor.colorName &&
      v.colorHex === selectedColor.colorHex,
  );
  const currentSizes = currentVariant?.sizes || [];
  const selectedSizeStock =
    currentSizes.find((s) => s.size === selectedSize)?.quantity || 0;

  const handleColorSelect = (colorName, colorHex) => {
    setSelectedColor({ colorName: colorName, colorHex: colorHex });
    const variant = stockVariants.find(
      (v) => v.colorName === colorName && v.colorHex === colorHex,
    );
    const firstAvailable =
      variant?.sizes?.find((s) => s.quantity > 0) || variant?.sizes?.[0];
    setSelectedSize(firstAvailable ? firstAvailable.size : "");
    setQuantity(1);
  };

  const handleSizeSelect = (size, qty) => {
    if (qty <= 0) return;
    setSelectedSize(size);
    setQuantity(1);
  };

  async function handleAddToCart(cartItem) {
    if (!selectedColor) {
      toast.error("Please select a color.");
      return;
    }
    if (!selectedSize) {
      toast.error("Please select a size.");
      return;
    }
    if (selectedSizeStock <= 0) {
      toast.error("Selected variant is out of stock.");
      return;
    }

    try {
      toast.promise(addToCart(cartItem), {
        loading: "Adding to cart...",
        success: (resData) => {
          setUserToken((prev) => !prev);
          return resData || "Added to cart.";
        },
        error: "Failed to add to cart.",
      });
    } catch (err) {}
  }

  async function handleAddToWishlist(productId) {
    try {
      toast.promise(addToWishlist(productId), {
        loading: "Adding to wishlist...",
        success: (data) => {
          setUserToken((prev) => !prev);
          return data || "Added to wishlist.";
        },
        error: "Failed to add to wishlist.",
      });
    } catch (err) {}
  }

  const handleCheckout = (cartItems) => {
    setCheckoutItems((prev) => [...new Set([...prev, ...cartItems])]);
    router.push("/checkout");
  };

  const productForCheckout = {
    name: product.name,
    status: product.status,
    seller: seller?._id,
    product: product._id,
    image: product.image,
    size: selectedSize,
    quantity: quantity,
    totalPrice: quantity * product.price,
    colorName: selectedColor.colorName,
    colorHex: selectedColor.colorHex,
  };

  const totalReviews = product?.reviews?.length || 0;
  const avgRating = totalReviews
    ? (
        product.reviews.reduce((acc, r) => acc + (r.rating || 0), 0) /
        totalReviews
      ).toFixed(1)
    : 0;

  return (
    <div className={styles.wrapper}>
      <div className={styles.heroGrid}>
        {/* Main Product Image */}
        <div className={styles.gallery}>
          <div className={styles.imageContainer}>
            <Image
              src={mainImageSrc}
              alt={product.name || "Product image"}
              fill
              priority
              sizes="(max-width: 900px) 100vw, 50vw"
              className={styles.image}
            />
            {product.totalStock <= 0 && (
              <span className={styles.soldOutBadge}>Sold Out</span>
            )}
          </div>
        </div>

        {/* Product Details & Actions */}
        <div className={styles.detailsColumn}>
          <nav className={styles.breadcrumb}>
            <span>Home</span> / <span>{product.category}</span> /{" "}
            <span className={styles.activeBreadcrumb}>{product.name}</span>
          </nav>

          <div className={styles.headerGroup}>
            <div className={styles.topMeta}>
              <span className={styles.category}>{product.category}</span>

              {/* Seller Details */}
              {seller && (
                <div className={styles.sellerBadge}>
                  {!sellerImgError && seller.profilePic ? (
                    <Image
                      src={sellerAvatarSrc}
                      alt={seller.firstName || "Seller"}
                      width={20}
                      height={20}
                      className={styles.sellerAvatar}
                      onError={() => setSellerImgError(true)}
                    />
                  ) : (
                    <span className={styles.sellerFallbackAvatar} aria-hidden="true">
                      {sellerInitial}
                    </span>
                  )}
                  <span className={styles.sellerName}>{sellerDisplayName}</span>
                </div>
              )}
            </div>

            <h1 className={styles.title}>{product.name}</h1>

            {/* Rating Summary */}
            <div className={styles.ratingRow}>
              {totalReviews > 0 ? (
                <>
                  <span className={styles.stars}>
                    {"★".repeat(Math.round(avgRating)) +
                      "☆".repeat(5 - Math.round(avgRating))}
                  </span>
                  <span className={styles.ratingText}>
                    {avgRating} ({totalReviews}{" "}
                    {totalReviews === 1 ? "review" : "reviews"})
                  </span>
                </>
              ) : (
                <span className={styles.noRatingText}>No ratings yet</span>
              )}
            </div>

            <div className={styles.priceRow}>
              <span className={styles.price}>${product.price}</span>
              <span className={styles.stockStatus}>
                {product.totalStock > 0
                  ? `${product.totalStock} in stock`
                  : "Out of stock"}
              </span>
            </div>
          </div>

          <p className={styles.description}>{product.description}</p>

          <hr className={styles.divider} />

          {/* Color Selector */}
          {stockVariants.length > 0 && (
            <div className={styles.selectorGroup}>
              <label className={styles.label}>
                Color:{" "}
                <strong>{selectedColor.colorName || "Select Color"}</strong>
              </label>
              <div className={styles.colorGrid}>
                {stockVariants.map((item) => (
                  <button
                    key={item.colorName}
                    type="button"
                    onClick={() =>
                      handleColorSelect(item.colorName, item.colorHex)
                    }
                    className={`${styles.colorSwatch} ${
                      selectedColor.colorName === item.colorName &&
                      selectedColor.colorHex === item.colorHex
                        ? styles.activeSwatch
                        : ""
                    }`}
                    style={{ backgroundColor: item.colorHex }}
                    title={item.colorName}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Size Selector */}
          {currentSizes.length > 0 && (
            <div className={styles.selectorGroup}>
              <label className={styles.label}>
                Size: <strong>{selectedSize || "Select Size"}</strong>
              </label>
              <div className={styles.sizeGrid}>
                {currentSizes.map((sObj) => {
                  const isOutOfStock = sObj.quantity <= 0;
                  const isSelected = selectedSize === sObj.size;

                  return (
                    <button
                      key={sObj.size}
                      type="button"
                      disabled={isOutOfStock}
                      onClick={() => handleSizeSelect(sObj.size, sObj.quantity)}
                      className={`${styles.sizeBtn} ${
                        isSelected ? styles.activeSize : ""
                      } ${isOutOfStock ? styles.outOfStock : ""}`}
                    >
                      {sObj.size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Action Area: Quantity, Total Price, Add to Cart, Buy Now & Wishlist */}
          <div className={styles.actionContainer}>
            {selectedSize && (
              <span className={styles.stockHint}>
                {selectedSizeStock} available
              </span>
            )}

            {/* Total Price Display */}
            <div className={styles.totalPriceRow}>
              <span>Total Price:</span>
              <strong className={styles.totalPriceAmount}>
                ${(product.price * quantity).toFixed(2)}
              </strong>
            </div>

            <div className={styles.primaryActionRow}>
              <div className={styles.quantityPicker}>
                <button
                  type="button"
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  disabled={quantity <= 1 || !selectedSize}
                >
                  -
                </button>
                <span>{quantity}</span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((prev) =>
                      selectedSizeStock > 0
                        ? Math.min(selectedSizeStock, prev + 1)
                        : prev + 1,
                    )
                  }
                  disabled={
                    quantity >= selectedSizeStock ||
                    !selectedSize ||
                    selectedSizeStock === 0
                  }
                >
                  +
                </button>
              </div>

              <button
                onClick={() =>
                  handleAddToCart({
                    seller: seller,
                    image: product.image,
                    name: product.name,
                    productId: product._id,
                    colorName: selectedColor,
                    colorHex: currentVariant?.colorHex,
                    size: selectedSize,
                    quantity: quantity,
                    totalPrice: product.price * quantity,
                  })
                }
                type="button"
                className={styles.addToCartBtn}
                disabled={product.totalStock <= 0 || selectedSizeStock <= 0}
              >
                {product.totalStock > 0 && selectedSizeStock > 0
                  ? "Add to Cart"
                  : "Out of Stock"}
              </button>

              <button
                onClick={() => handleAddToWishlist(id)}
                type="button"
                className={styles.wishlistBtn}
                title="Add to Wishlist"
              >
                <svg
                  width="18"
                  height="18"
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
            </div>

            <button
              onClick={() => handleCheckout([productForCheckout])}
              type="button"
              className={styles.buyNowBtn}
              disabled={product.totalStock <= 0 || selectedSizeStock <= 0}
            >
              Buy Now
            </button>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className={styles.reviewsSection}>
        <h2 className={styles.reviewsTitle}>
          Customer Reviews ({totalReviews})
        </h2>

        {totalReviews === 0 ? (
          <div className={styles.emptyReviews}>
            <p className={styles.noReviewsText}>
              No reviews yet for this product.
            </p>
            <span className={styles.subText}>
              Be the first to share your thoughts after purchasing!
            </span>
          </div>
        ) : (
          <div className={styles.reviewsList}>
            {product.reviews.map((rev, index) => (
              <div key={rev._id || index} className={styles.reviewCard}>
                <div className={styles.reviewHeader}>
                  <div className={styles.reviewerInfo}>
                    <Image
                      src={getSafeImageSrc(rev.userProfilePic, "/placeholder.jpg")}
                      alt={rev.userName || "Reviewer"}
                      width={28}
                      height={28}
                      className={styles.reviewerAvatar}
                    />
                    <span className={styles.reviewerName}>
                      {rev.userName || "Anonymous"}
                    </span>
                  </div>

                  <span className={styles.reviewStars}>
                    {"★".repeat(rev.rating) + "☆".repeat(5 - rev.rating)}
                  </span>
                </div>

                {rev.review && (
                  <p className={styles.reviewText}>{rev.review}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}