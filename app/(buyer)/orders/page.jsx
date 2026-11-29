"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "./page.module.css";
import { useQuery } from "@tanstack/react-query";
import { addReview, getOrderHistory } from "./orders.actions";
import { useContext, useEffect, useRef, useState } from "react";
import { AppContext } from "@/store/AppContext";
import Loader from "@/components/Loader";
import SignInRequired from "@/components/SigninRequired";
import { toast } from "sonner";

export default function OrdersPage() {
  useEffect(() => {
    document.title = "Order History | Emporium";
  }, []);

  const { userToken, isUserLoading, isUserError, setUserToken } =
    useContext(AppContext);

  const { data, isLoading } = useQuery({
    queryKey: ["orders", userToken],
    queryFn: getOrderHistory,
  });

  const [activeTab, setActiveTab] = useState("all");

  const [filteredData, setFilteredData] = useState();
  const [reviewOrder, setReviewOrder] = useState(null);

  useEffect(() => {
    if (!data) return;

    const getLatestTime = (item) => {
      const rawDate = item.updatedAt ?? item.date ?? item.createdAt;
      const parsed = rawDate ? new Date(rawDate).getTime() : 0;
      return Number.isNaN(parsed) ? 0 : parsed;
    };
    // TABS
    if (activeTab == "all") {
      setFilteredData(data.sort((a, b) => getLatestTime(b) - getLatestTime(a)));
    } else {
      setFilteredData(
        data.filter((item) => item.status.toLowerCase() == activeTab),
      );
    }
  }, [data, activeTab]);

  const reviewDescRef = useRef();
  const [reviewStars, setReviewStars] = useState(1);

  const handleReviewStars = (selectedStar) => {
    setReviewStars(selectedStar);
  };

  async function handleReview() {
    try {
      toast.promise(
        addReview(reviewOrder.product, reviewStars, reviewDescRef.current.value),
        {
          loading: "Submitting review...",
          success: () => {
            setUserToken((prev) => !prev);
            return "Review submitted.";
          },
          error: "Failed to submit review.",
        },
      );
    } catch (err) {}
  }

  if (isUserLoading || isLoading) return <Loader />;
  if (isUserError) return <SignInRequired />;

  const dateFormatter = Intl.DateTimeFormat(["en-US"], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className={`container ${styles.pageContainer}`}>
      <div className="pageHeader">
        <h1>Order history</h1>
        <p>Track and review all of your past purchases and item details.</p>
      </div>

      <nav className={styles.filterTabs}>
        <span
          onClick={() => {
            setActiveTab("all");
          }}
          className={activeTab == "all" ? styles.tabActive : ""}
        >
          All orders <em>{data?.length || 0}</em>
        </span>
        <span
          onClick={() => {
            setActiveTab("pending");
          }}
          className={activeTab == "pending" ? styles.tabActive : ""}
        >
          Pending{" "}
          <em>{data?.filter((item) => item.status == "Pending").length}</em>
        </span>
        <span
          onClick={() => {
            setActiveTab("processing");
          }}
          className={activeTab == "processing" ? styles.tabActive : ""}
        >
          Processing{" "}
          <em>{data?.filter((item) => item.status == "Processing").length}</em>
        </span>
        <span
          onClick={() => {
            setActiveTab("shipped");
          }}
          className={activeTab == "shipped" ? styles.tabActive : ""}
        >
          Shipped{" "}
          <em>{data?.filter((item) => item.status == "Shipped").length}</em>
        </span>
        <span
          onClick={() => {
            setActiveTab("delivered");
          }}
          className={activeTab == "delivered" ? styles.tabActive : ""}
        >
          To Review{" "}
          <em>{data?.filter((item) => item.status == "Delivered").length}</em>
        </span>
        <span
          onClick={() => {
            setActiveTab("cancelled");
          }}
          className={activeTab == "cancelled" ? styles.tabActive : ""}
        >
          Cancelled{" "}
          <em>{data?.filter((item) => item.staus == "Cancelled").length}</em>
        </span>
      </nav>

      <div className={styles.ordersList}>
        {filteredData?.map((item, index) => (
          <div key={index} className={styles.orderCard}>
            {/* Order Header Meta (Date, Status, Total) */}
            <div className={styles.orderHeader}>
              <div className={styles.orderMetaLeft}>
                <span className={styles.orderDate}>
                  {dateFormatter.format(new Date(item.date))}
                </span>
              </div>
              <div className={styles.orderMetaRight}>
                {item.status && <span className="badge">{item.status}</span>}
              </div>
            </div>

            {/* Single Line Item */}
            <div className={styles.itemsList}>
              <div className={styles.itemRow}>
                {/* Positioned thumbnail frame required for next/image fill */}
                <div className={styles.itemImageWrapper}>
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="56px"
                    className={styles.itemImg}
                  />
                </div>

                <div className={styles.itemDetails}>
                  <h3 className={styles.itemName}>{item.name}</h3>
                  <div className={styles.itemBadges}>
                    <span className={styles.badgeItem}>
                      {item.colorHex && (
                        <span
                          style={{
                            display: "inline-block",
                            width: "8px",
                            height: "8px",
                            borderRadius: "50%",
                            backgroundColor: item.colorHex,
                            marginRight: "4px",
                          }}
                        />
                      )}
                      Color: {item.colorName}
                    </span>
                    <span className={styles.badgeItem}>Size: {item.size}</span>
                    <span className={styles.badgeItem}>
                      Qty: {item.quantity}
                    </span>
                  </div>
                </div>

                <div className={styles.itemPrice}>
                  ${item.totalPrice.toFixed(2)}
                </div>

                <div className={styles.itemAction}>
                  <Link
                    href={`/product/${item.product}`}
                    target="_blank"
                    className={styles.viewLink}
                  >
                    View Item
                  </Link>
                  {item.status === "Delivered" && (
                    <button
                      type="button"
                      className={styles.reviewBtn}
                      onClick={() => setReviewOrder(item)}
                    >
                      Give Review
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Shipping Address Footer embedded in the item */}
            <div className={styles.orderFooter}>
              <div className={styles.shippingAddress}>
                <span className={styles.addressLabel}>Shipping Address</span>
                <p className={styles.addressValue}>
                  {item.shippingAddress.firstName}{" "}
                  {item.shippingAddress.lastName}, {item.shippingAddress.street}
                  ,{" "}
                  <span className={styles.city}>
                    {item.shippingAddress.city}
                  </span>{" "}
                  <span className={styles.zip}>{item.shippingAddress.zip}</span>
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {reviewOrder && (
        <div
          className={styles.modalBackdrop}
          onClick={() => setReviewOrder(null)}
        >
          <div
            className={styles.modalCard}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.modalHeader}>
              <h3>Give Review</h3>
              <button
                type="button"
                className={styles.closeBtn}
                onClick={() => setReviewOrder(null)}
              >
                ✕
              </button>
            </div>
            <p className={styles.modalProduct}>{reviewOrder.name}</p>

            <div className={styles.starsRow}>
              <span
                onClick={() => handleReviewStars(1)}
                style={{ color: reviewStars >= 1 ? "#b98a4a" : "#cecece" }}
                className={styles.star}
              >
                ★
              </span>
              <span
                onClick={() => handleReviewStars(2)}
                style={{ color: reviewStars >= 2 ? "#b98a4a" : "#ccc" }}
                className={styles.star}
              >
                ★
              </span>
              <span
                onClick={() => handleReviewStars(3)}
                style={{ color: reviewStars >= 3 ? "#b98a4a" : "#ccc" }}
                className={styles.star}
              >
                ★
              </span>
              <span
                onClick={() => handleReviewStars(4)}
                style={{ color: reviewStars >= 4 ? "#b98a4a" : "#ccc" }}
                className={styles.star}
              >
                ★
              </span>
              <span
                onClick={() => handleReviewStars(5)}
                style={{ color: reviewStars >= 5 ? "#b98a4a" : "#ccc" }}
                className={styles.star}
              >
                ★
              </span>
            </div>

            <textarea
              ref={reviewDescRef}
              rows={4}
              placeholder="Write your review..."
              className={styles.reviewTextarea}
            />

            <div className={styles.modalActions}>
              <button
                type="button"
                className={styles.cancelBtn}
                onClick={() => setReviewOrder(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={styles.submitBtn}
                onClick={() => {
                  setReviewOrder(null);
                  handleReview();
                }}
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}