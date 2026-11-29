"use client";
import AdminSidebar from "@/components/AdminSidebar";
import SignInRequired from "@/components/SigninRequired";
import SellerOnly from "@/components/SellerOnly";
import Loader from "@/components/Loader";
import { AppContext } from "@/store/AppContext";
import { useContext, useMemo, useEffect } from "react";
import Link from "next/link";
import styles from "./page.module.css";

export default function AdminDashboardPage() {
  useEffect(() => {
    document.title = "Dashboard | Emporium Seller";
  }, []);

  const { userData, isUserLoading, isUserError } = useContext(AppContext);

  const getLatestTime = (item) => {
    const rawDate = item.updatedAt ?? item.date ?? item.createdAt;
    const parsed = rawDate ? new Date(rawDate).getTime() : 0;
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const orders =
    userData?.orders?.sort((a, b) => getLatestTime(b) - getLatestTime(a)) || [];
  const products = userData?.products || [];

  // Compute summary metrics and last-7-days delivered sales in one pass
  const toLocalDateKey = (dateInput) => {
    const d = new Date(dateInput);
    if (Number.isNaN(d.getTime())) return null;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const { totalSales, uniqueCustomerCount, last7DaysSales, maxDaySales } =
    useMemo(() => {
      let sales = 0;
      const customerSet = new Set();

      // Build buckets for the last 7 days (oldest -> today) using local calendar dates
      const now = new Date();
      const dayBuckets = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(now);
        d.setHours(0, 0, 0, 0);
        d.setDate(now.getDate() - (6 - i));

        return {
          key: toLocalDateKey(d),
          label: d.toLocaleDateString("en-US", { weekday: "short" }),
          amount: 0,
        };
      });

      const bucketMap = new Map(dayBuckets.map((b) => [b.key, b]));

      for (const order of orders) {
        if (order?.customer) {
          customerSet.add(order.customer);
        }

        if (order?.status?.toLowerCase() === "delivered") {
          const price = Number(order?.totalPrice) || 0;
          sales += price;

          // Match order using `order.date` (with fallback to createdAt/updatedAt if ever present)
          const timestamp = order?.date || order?.createdAt || order?.updatedAt;
          const key = timestamp ? toLocalDateKey(timestamp) : null;
          const bucket = key ? bucketMap.get(key) : null;

          if (bucket) {
            bucket.amount += price;
          }
        }
      }

      const highest = Math.max(...dayBuckets.map((b) => b.amount), 0);

      return {
        totalSales: sales,
        uniqueCustomerCount: customerSet.size,
        last7DaysSales: dayBuckets,
        maxDaySales: highest,
      };
    }, [orders]);

  if (isUserLoading) return <Loader />;
  if (isUserError) return <SignInRequired />;
  if (userData?.role == "buyer") return <SellerOnly />;

  return (
    <div className={styles.shell}>
      <AdminSidebar active="dashboard" />

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <h1>Dashboard</h1>
            <p className={styles.subtext}>
              Overview of store performance and recent activity.
            </p>
          </div>
        </header>

        {/* 1. Essential Metrics Grid */}
        <section className={styles.metricsGrid}>
          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Total Sales</span>
            <h2 className={styles.metricValue}>
              ${Math.round(totalSales).toLocaleString()}
            </h2>
          </div>

          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Orders</span>
            <h2 className={styles.metricValue}>{orders.length}</h2>
          </div>

          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Products</span>
            <h2 className={styles.metricValue}>{products.length}</h2>
          </div>

          <div className={styles.metricCard}>
            <span className={styles.metricLabel}>Customers</span>
            <h2 className={styles.metricValue}>
              {uniqueCustomerCount.toLocaleString()}
            </h2>
          </div>
        </section>

        {/* 2. Main Content Split: Chart & Recent Orders */}
        <div className={styles.contentGrid}>
          {/* Sales Chart Overview */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h3>Sales Overview</h3>
              <span className={styles.periodTag}>Last 7 Days</span>
            </div>
            <div className={styles.chartPlaceholder}>
              {last7DaysSales.map((day) => {
                const ratio = maxDaySales > 0 ? day.amount / maxDaySales : 0;
                const barHeight =
                  day.amount > 0 ? Math.max(Math.round(ratio * 100), 10) : 0;

                return (
                  <div
                    key={day.key}
                    className={styles.chartBarCol}
                    title={`$${Math.round(day.amount).toLocaleString()}`}
                  >
                    <div
                      className={styles.barFill}
                      style={{ height: `${barHeight}%` }}
                    />
                    <span className={styles.barLabel}>{day.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Orders Section */}
          <div className={styles.card}>
            <div className={styles.cardHeader}>
              <h3>Recent Orders</h3>
              <Link href="/admin/orders" className={styles.viewAllLink}>
                View all &rarr;
              </Link>
            </div>

            {/* Desktop Table */}
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.slice(0, 5).map((o) => (
                    <tr key={o._id}>
                      <td>
                        {o.customerFirstName} {o.customerLastName}
                      </td>
                      <td className={styles.priceText}>${o.totalPrice}</td>
                      <td>
                        <span>{o.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Card List Fallback */}
            <div className={styles.mobileCardList}>
              {orders.slice(0, 5).map((o, i) => (
                <div key={o._id || i} className={styles.mobileCardItem}>
                  <div className={styles.mobileCardRow}>
                    <span className={styles.priceText}>${o.totalPrice}</span>
                  </div>
                  <div className={styles.mobileCardRow}>
                    <span className={styles.customerText}>
                      {o.customerFirstName} {o.customerLastName}
                    </span>
                    <span>{o.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
