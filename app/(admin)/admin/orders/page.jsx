"use client";
import SignInRequired from "@/components/SigninRequired";
import SellerOnly from "@/components/SellerOnly";
import { AppContext } from "@/store/AppContext";
import { useContext, useState, useEffect, useRef } from "react";
import styles from "./page.module.css";
import AdminSidebar from "@/components/AdminSidebar";
import Loader from "@/components/Loader";
import Link from "next/link";
import Image from "next/image";
import { changeOrderStatus, getOrders } from "./orders.actions";
import { toast } from "sonner";
import { useQuery } from "@tanstack/react-query";
import ConfirmPopup from "@/components/ConfirmPopup";

const statuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

export default function AdminOrdersPage() {
  useEffect(() => {
    document.title = "Orders | Emporium Seller";
  }, []);
  const { userData, isUserLoading, isUserError, setUserToken, userToken } =
    useContext(AppContext);

  const [orderStatuses, setOrderStatuses] = useState();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentOrderStatus, setCurrentOrderStatus] = useState({
    orderId: "",
    status: "",
    customerId: "",
    product: {},
    oldStatus: "",
  });

  async function handleStatusChange() {
    const { orderId, status, customerId, product } = currentOrderStatus;
    try {
      toast.promise(changeOrderStatus(orderId, status, customerId, product), {
        loading: "Updating status...",
        success: () => {
          setUserToken((prev) => !prev);
          setIsModalOpen(false);
          return "Status Updated.";
        },
        error: (err) => {
          console.log(err);
          return "Failed to update status.";
        },
      });
    } catch (err) {}
  }

  const handleConfirmationModal = (
    orderId,
    status,
    customerId,
    product,
    oldStatus,
  ) => {
    setIsModalOpen(true);
    setCurrentOrderStatus({ orderId, status, customerId, product, oldStatus });
  };

  // FILTERING and SORTING

  const [activeTab, setActiveTab] = useState("all");
  const searchRef = useRef();

  const handleGetOrders = async () => {
    const drafts = await getOrders();
    setFilteredData(drafts);
    return drafts;
  };

  const {
    data: orders,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["orders", userToken],
    queryFn: handleGetOrders,
  });

  const [filteredData, setFilteredData] = useState(orders);

  useEffect(() => {
    if (!orders) return;

    // STATUSES
    orders.map((o) => {
      setOrderStatuses((prev) => ({
        ...prev,
        [o._id]: o.status,
      }));
    });

    const getLatestTime = (item) => {
      const rawDate = item.updatedAt ?? item.date ?? item.createdAt;
      const parsed = rawDate ? new Date(rawDate).getTime() : 0;
      return Number.isNaN(parsed) ? 0 : parsed;
    };

    setFilteredData((prev) =>
      prev.sort((a, b) => getLatestTime(b) - getLatestTime(a)),
    );
  }, [activeTab, orders]);

  const handleFilterOrdersBySearch = (e) => {
    setFilteredData(
      orders.filter(
        (item) =>
          item.productName.toLowerCase().includes(searchRef.current.value) ||
          item.customerFirstName
            .toLowerCase()
            .includes(searchRef.current.value) ||
          item.customerLastName.toLowerCase().includes(searchRef.current.value),
      ),
    );
  };

  const handleFilterOrders = (filteredStatus) => {
    if (filteredStatus == "all") {
      setFilteredData(orders);
    } else {
      setFilteredData(
        orders.filter((item) => item.status.toLowerCase() == filteredStatus),
      );
      orders.map((o) => {
        setOrderStatuses((prev) => ({
          ...prev,
          [o._id]: o.status,
        }));
      });
    }
  };

  const handleSortOrders = (e) => {
    const value = e.target.value;

    const getTime = (item) => {
      const rawDate = item.date ?? item.createdAt ?? item.updatedAt;
      const parsed = rawDate ? new Date(rawDate).getTime() : 0;
      return Number.isNaN(parsed) ? 0 : parsed;
    };

    const getLatestTime = (item) => {
      const rawDate = item.updatedAt ?? item.date ?? item.createdAt;
      const parsed = rawDate ? new Date(rawDate).getTime() : 0;
      return Number.isNaN(parsed) ? 0 : parsed;
    };

    setFilteredData((prev = []) => {
      const sorted = [...prev];

      if (value === "name") {
        return sorted.sort((a, b) =>
          (a.productName || a.name || "").localeCompare(
            b.productName || b.name || "",
            undefined,
            { sensitivity: "base" },
          ),
        );
      }

      if (value === "oldest") {
        return sorted.sort((a, b) => getTime(a) - getTime(b));
      }

      if (value === "latest") {
        return sorted.sort((a, b) => getLatestTime(b) - getLatestTime(a));
      }

      if (value === "total-asc") {
        return sorted.sort(
          (a, b) => (Number(a.totalPrice) || 0) - (Number(b.totalPrice) || 0),
        );
      }

      if (value === "total-desc") {
        return sorted.sort(
          (a, b) => (Number(b.totalPrice) || 0) - (Number(a.totalPrice) || 0),
        );
      }

      return prev;
    });
  };

  if (isUserLoading || isLoading) return <Loader />;
  if (isUserError) return <SignInRequired />;
  if (userData?.role == "buyer") return <SellerOnly />;

  const dateFormatter = Intl.DateTimeFormat(["en-US"], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <div className={styles.shell}>
      <ConfirmPopup
        onClose={() => setIsModalOpen(false)}
        isOpen={isModalOpen}
        onConfirm={() => handleStatusChange()}
        oldStatus={currentOrderStatus.oldStatus}
        status={currentOrderStatus.status}
      />
      <AdminSidebar active="orders" />

      <main className={styles.main}>
        <header className={styles.topbar}>
          <div>
            <h1>Manage Orders</h1>
            <p className={styles.subtext}>
              Track product purchases and update fulfillment status.
            </p>
          </div>
        </header>

        {/* Filter, Sort and Search Bar */}
        <div className={styles.filterBar}>
          <div className={styles.filterGroup}>
            <select
              className={styles.filterSelect}
              defaultValue=""
              onChange={(e) => handleFilterOrders(e.target.value)}
            >
              <option defaultChecked value="all">
                All Statuses
              </option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>

            <select
              onChange={(e) => handleSortOrders(e)}
              className={styles.filterSelect}
              defaultValue=""
            >
              <option defaultChecked value="latest">
                Latest
              </option>
              <option value="oldest">Oldest</option>
              <option value="name">Name A-Z</option>
              <option value="total-asc">Total Price: Low to High</option>
              <option value="total-desc">Total Price: High to Low</option>
            </select>
          </div>

          <input
            onChange={(e) => handleFilterOrdersBySearch(e)}
            ref={searchRef}
            type="text"
            placeholder="Search by product or customer..."
            className={styles.search}
          />
        </div>

        {/* Desktop Table View */}
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Product</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orderStatuses &&
                filteredData?.map((o) => {
                  const orderKey = o._id;
                  const currentStatus = orderStatuses[orderKey];

                  if (currentStatus == o.status)
                    return (
                      <tr key={orderKey}>
                        <td>
                          <div className={styles.productCell}>
                            {/* Positioned thumbnail box required for next/image fill */}
                            <div className={styles.productImgBox}>
                              <Image
                                src={o.productImage || "/placeholder.jpg"}
                                alt={o.productName}
                                fill
                                sizes="38px"
                                className={styles.productImg}
                              />
                            </div>
                            <span className={styles.productName}>
                              {o.productName}
                            </span>
                          </div>
                        </td>
                        <td>
                          {o.customerFirstName} {o.customerLastName}
                        </td>
                        <td>{dateFormatter.format(new Date(o.date))}</td>
                        <td className={styles.totalPrice}>${o.totalPrice}</td>
                        <td>
                          <select
                            className={styles.nativeSelect}
                            defaultValue={currentStatus}
                            onChange={(e) =>
                              handleConfirmationModal(
                                o._id,
                                e.target.value,
                                o.customer,
                                o,
                                o.status,
                              )
                            }
                          >
                            {statuses.map((status) => (
                              <option
                                defaultChecked={status == currentStatus}
                                key={status}
                                value={status}
                              >
                                {status}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <Link
                            href={`/admin/orders/${o._id}`}
                            className={styles.viewLink}
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    );
                })}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className={styles.mobileCardList}>
          {orderStatuses &&
            filteredData?.map((o, i) => {
              const orderKey = o._id || i;
              const currentStatus = orderStatuses[orderKey];

              if (currentStatus == o.status)
                return (
                  <div key={orderKey} className={styles.orderCard}>
                    <div className={styles.cardHeader}>
                      <div className={styles.productCell}>
                        {/* Positioned thumbnail box required for next/image fill */}
                        <div className={styles.productImgBox}>
                          <Image
                            src={o.productImage || "/placeholder.jpg"}
                            alt={o.productName}
                            fill
                            sizes="38px"
                            className={styles.productImg}
                          />
                        </div>
                        <span className={styles.productName}>
                          {o.productName}
                        </span>
                      </div>
                      <span className={styles.totalPrice}>${o.totalPrice}</span>
                    </div>

                    <div className={styles.cardBody}>
                      <div>
                        <span className={styles.cardLabel}>Customer</span>
                        <p className={styles.cardValue}>
                          {o.customerFirstName} {o.customerLastName}
                        </p>
                      </div>
                      <div>
                        <span className={styles.cardLabel}>Date</span>
                        <p className={styles.cardValue}>
                          {dateFormatter.format(new Date(o.date))}
                        </p>
                      </div>
                      <div>
                        <span className={styles.cardLabel}>Status</span>
                        <select
                          className={styles.nativeSelect}
                          defaultValue={currentStatus}
                          onChange={(e) =>
                            handleConfirmationModal(
                              o._id,
                              e.target.value,
                              o.customer,
                              o,
                              o.status,
                            )
                          }
                        >
                          {statuses.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className={styles.cardFooter}>
                      <Link
                        href={`/admin/orders/${o._id}`}
                        className={styles.viewLink}
                      >
                        View Details &rarr;
                      </Link>
                    </div>
                  </div>
                );
            })}
        </div>
      </main>
    </div>
  );
}