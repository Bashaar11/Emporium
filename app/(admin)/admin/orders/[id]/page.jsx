"use client";

import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useContext, useEffect, useRef } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import Loader from "@/components/Loader";
import Link from "next/link";
import Image from "next/image";
import styles from "./page.module.css";
import { changeOrderStatus, getOrderDetails } from "../orders.actions";
import { AppContext } from "@/store/AppContext";
import { toast } from "sonner";

export default function OrderDetailsPage() {
  const params = useParams();
  const orderId = params.id;

  const { setUserToken } = useContext(AppContext);

  const dropdownRef = useRef(null);

  const { data: order, isLoading } = useQuery({
    queryKey: ["order-details", orderId],
    queryFn: () => getOrderDetails(orderId),
  });

  useEffect(() => {
    document.title = `${order?._id ? `Order #${order._id.slice(-6)}` : "Order Details"} | Emporium Seller`;
  }, [order?._id]);

  // Close dropdown on outside click (kept if needed for custom UI extensions)
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        // handle close if needed
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleStatusChange(orderId, status, customerId, product) {
    try {
      toast.promise(changeOrderStatus(orderId, status, customerId, product), {
        loading: "Updating status...",
        success: () => {
          setUserToken((prev) => !prev);
          return "Status Updated.";
        },
        error: "Failed to update status.",
      });
    } catch (err) {}
  }

  if (isLoading) return <Loader />;

  return (
    <div className={styles.shell}>
      <AdminSidebar active="orders" />

      <main className={styles.main}>
        <div className={styles.headerRow}>
          <Link href="/admin/orders" className={styles.backLink}>
            &larr; Back to Orders
          </Link>

          {/* Status Dropdown */}
          <select
            onChange={(e) =>
              handleStatusChange(orderId, e.target.value, order?.customer, order)
            }
            className={styles.filterSelect}
            defaultValue={order?.status}
          >
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
        </div>

        <div className={styles.pageTitle}>
          <h1>Order Details</h1>
          <p className={styles.subtext}>ID: {order._id}</p>
        </div>

        <div className={styles.contentGrid}>
          {/* Product Summary Card */}
          <div className={styles.card}>
            <h3>Product Information</h3>
            <div className={styles.productInfoRow}>
              {/* Positioned thumbnail container required for next/image fill */}
              <div className={styles.productImgBox}>
                <Image
                  src={order.productImage}
                  alt={order.productName}
                  fill
                  sizes="60px"
                  className={styles.productImg}
                />
              </div>
              <div>
                <h4 className={styles.prodName}>{order.productName}</h4>
                <p className={styles.categoryText}>
                  Category: {order.category}
                </p>

                {/* Color & Size Badges */}
                <div className={styles.itemBadges}>
                  {order.colorName && (
                    <span className={styles.badgeItem}>
                      <span
                        style={{
                          display: "inline-block",
                          width: "8px",
                          height: "8px",
                          borderRadius: "50%",
                          backgroundColor: order.colorHex || "#ccc",
                          marginRight: "4px",
                        }}
                      />
                      Color: {order.colorName}
                    </span>
                  )}
                  {order.size && (
                    <span className={styles.badgeItem}>Size: {order.size}</span>
                  )}
                </div>
              </div>
            </div>

            <div className={styles.financialRow}>
              <div>
                <span className={styles.label}>Quantity</span>
                <p className={styles.value}>{order.quantity}</p>
              </div>
              <div>
                <span className={styles.label}>Total Price</span>
                <p className={styles.value}>${order.totalPrice.toFixed(2)}</p>
              </div>
            </div>
          </div>

          {/* Customer & Fulfillment Card */}
          <div className={styles.card}>
            <h3>Customer & Date</h3>
            <div className={styles.infoGroup}>
              <span className={styles.label}>Customer Name</span>
              <p className={styles.value}>
                {order.customerFirstName} {order.customerLastName}
              </p>
            </div>
            <div className={styles.infoGroup}>
              <span className={styles.label}>Order Date</span>
              <p className={styles.value}>
                {new Date(order.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>

          {/* Shipping Address Card */}
          <div className={styles.card}>
            <h3>Shipping Address</h3>
            <div className={styles.infoGroup}>
              <span className={styles.label}>Recipient Name</span>
              <p className={styles.value}>
                {order.shippingAddress.recepientFirstName}{" "}
                {order.shippingAddress.recepientLastName}
              </p>
            </div>
            <div className={styles.infoGroup}>
              <span className={styles.label}>Street</span>
              <p className={styles.value}>{order.shippingAddress.street}</p>
            </div>
            <div className={styles.infoGroup}>
              <span className={styles.label}>City</span>
              <p className={styles.value}>{order.shippingAddress.city}</p>
            </div>
            {order.shippingAddress.zip && (
              <div className={styles.infoGroup}>
                <span className={styles.label}>ZIP</span>
                <p className={styles.value}>{order.shippingAddress.zip}</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}