"use client";

import Link from "next/link";
import styles from "./page.module.css";
import {
  changeRole,
  logout,
  changePassword,
  getUserById,
} from "./profile.actions";
import { useContext, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "sonner";
import LogoutModal from "@/components/LogoutModal";
import { AppContext } from "@/store/AppContext";
import { ChangePasswordModal } from "@/components/ChangePasswordModal";
import { EditProfileModal } from "@/components/EditProfileModal";
import SellerOnboardingModal from "@/components/SellerOnboardingModal";
import NoUserFound from "@/components/NoUserFound";
import Loader from "@/components/Loader";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import ConfirmPopup from "@/components/ConfirmPopup";
import { changeOrderStatus } from "@/app/(admin)/admin/orders/orders.actions";
import { getOrderHistory } from "../../orders/orders.actions";

// Change this to ['buyer'], ['seller'] or both — the page reshapes itself.
// const roles = ["buyer"];
// const roles = ['seller'];
// const roles = ['buyer','seller'];

export default function ProfilePage() {
  const router = useRouter();

  const queryClient = useQueryClient();
  const { id } = useParams();
  const { setUserToken, userData, userToken, isUserLoading } =
    useContext(AppContext);

  const getUser = async () => {
    const clientSideUser = await getUserById(id);
    return clientSideUser;
  };

  const {
    data: user,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["profile", id],
    queryFn: getUser,
  });

  useEffect(() => {
    document.title = `${userData?.role == "seller" ? userData?.storeName : `${userData?.firstName} ${userData?.lastName}` || "Profile Details"} | Emporium`;
  }, [userData, userToken]);

  const { data: orderHistory, isLoading: isOrderHistoryLoading } = useQuery({
    queryKey: ["orderHistory", id],
    queryFn: getOrderHistory,
  });

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSellerModalOpen, setIsSellerModalOpen] = useState(false);
  const [isPasswordPending, setIsPasswordPending] = useState(false);

  const [filteredOrders, setFilteredOrders] = useState([]);
  const [filteredOrderHistory, setFilteredOrderHistory] = useState([]);

  useEffect(() => {
    if (!userData || isUserLoading || !orderHistory || isOrderHistoryLoading)
      return;

    setFilteredOrders(
      userData.orders.filter((item) => item.status == "Pending"),
    );
    const getLatestTime = (item) => {
      const rawDate = item.updatedAt ?? item.date ?? item.createdAt;
      const parsed = rawDate ? new Date(rawDate).getTime() : 0;
      return Number.isNaN(parsed) ? 0 : parsed;
    };

    setFilteredOrderHistory(
      orderHistory
        .sort((a, b) => getLatestTime(b) - getLatestTime(a))
        .slice(0, 3),
    );
  }, [userData, orderHistory]);

  async function handleChangePassword(formData) {
    setIsPasswordPending(true);
    try {
      toast.promise(changePassword(formData), {
        loading: "Updating password...",
        success: () => {
          setIsPasswordModalOpen(false);
          return "Password updated.";
        },
        error: (err) => err?.message || "Failed to update password.",
      });
    } catch (err) {
    } finally {
      setIsPasswordPending(false);
    }
  }

  async function handleChangeRole(formData) {
    try {
      toast.promise(changeRole(formData), {
        loading: "Creating seller account...",
        success: async () => {
          setIsSellerModalOpen(false);
          router.refresh();
          return "Seller account created successfully.";
        },
        error: (err) => err?.message || "Failed to create seller account.",
      });
    } catch (err) {
    } finally {
      setUserToken((prev) => !prev);
    }
  }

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

  if (isLoading || isUserLoading || isOrderHistoryLoading) return <Loader />;
  if (isError) return <NoUserFound />;

  const isBuyer = user.role == "buyer" || user.role == "seller";
  const isSeller = user.role == "seller";

  const formattedJoinedDate = new Date(user.createdAt).toLocaleDateString(
    "en-US",
    {
      month: "short",
      year: "numeric",
    },
  );

  const dateFormatter = Intl.DateTimeFormat(["en-US"], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  console.log(userData);
  return (
    <>
      {/* Modals */}
      <ConfirmPopup
        onClose={() => setIsModalOpen(false)}
        isOpen={isModalOpen}
        onConfirm={() => handleStatusChange()}
        oldStatus={currentOrderStatus.oldStatus}
        status={currentOrderStatus.status}
      />

      <EditProfileModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        user={user}
        userId={id}
        onSave={async () => {
          await queryClient.invalidateQueries({ queryKey: ["profile", id] });
          setUserToken((prev) => !prev);
          router.refresh();
        }}
      />

      <SellerOnboardingModal
        isOpen={isSellerModalOpen}
        onClose={() => setIsSellerModalOpen(false)}
        formAction={handleChangeRole}
        user={user}
      />
      <ChangePasswordModal
        isOpen={isPasswordModalOpen}
        onClose={() => setIsPasswordModalOpen(false)}
        handleSubmit={handleChangePassword}
        isPending={isPasswordPending}
      />
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={logout}
      />

      <header className={styles.cover}>
        <div className={`media ${styles.coverMedia}`}>
          {user.storeBanner && user.storeBanner != "" ? (
            <img src={user.storeBanner} alt="Profile cover" />
          ) : (
            <div className="blackPlaceholder"></div>
          )}
        </div>
      </header>

      <div className="container">
        <section className={styles.identity}>
          <div className={`media ${styles.avatar}`}>
            <img
              src={
                user.profilePic && user.profilePic != ""
                  ? user.profilePic
                  : "/profile.png"
              }
              alt={user.name}
            />
          </div>

          <div className={styles.identityMain}>
            <div className={styles.nameRow}>
              <h1>
                {isSeller
                  ? user.storeName
                  : `${user.firstName || "---"} ${user.lastName || "---"}`}
              </h1>
              <div className={styles.roleBadges}>
                {isBuyer && <span className="badge badgeNeutral">Buyer</span>}
                {isSeller && <span className="badge badgeSuccess">Seller</span>}
              </div>
            </div>
            {isSeller && (
              <p className={styles.handle}>
                {user.firstName || "----"} {user.lastName || "----"}
              </p>
            )}
            <p className={styles.metaLine}>
              Member since {formattedJoinedDate || "----"}
            </p>
            {isSeller && (
              <p className={styles.sellerLine}>
                <span className={styles.stars}>★★★★☆</span> 4.8 seller rating ·
                86 sales
              </p>
            )}
          </div>

          <div className={styles.identityActions}>
            <button
              onClick={async () => {
                await navigator.clipboard.writeText(window.location.href);
                toast("Profile link copied");
              }}
              type="button"
              className="btnOutline btnSm"
            >
              Share profile
            </button>
            <div
              onClick={() => setIsEditModalOpen(true)}
              href="#"
              className="btnPrimary btnSm"
            >
              Edit account
            </div>
          </div>
        </section>

        {/* <div className={styles.statStrip}>
          {stats.map((s) => (
            <div className={styles.stat} key={s.label}>
              <span className={styles.statValue}>{s.value}</span>
              <span className={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div> */}

        {/* <nav className={styles.tabs}>
          <span className={styles.tabActive}>Overview</span>
          {isBuyer && <Link href="/orders">Purchases</Link>}
          {isSeller && <Link href="#">Listings</Link>}
          {isSeller && <Link href="#">Sales</Link>}
          <Link href="#">Reviews</Link>
          {isBuyer && <Link href="/wishlist">Wishlist</Link>}
          <Link href="#">Settings</Link>
        </nav> */}

        <div className={styles.layout}>
          <main className={styles.mainCol}>
            {isSeller && (
              <section className={styles.card}>
                <div className={styles.cardHead}>
                  <div>
                    <h2>{user.storeName}</h2>
                    <span className={styles.cardSub}>Your storefront</span>
                  </div>
                  <Link
                    target="_blank"
                    href="/admin/products"
                    className={styles.cardLink}
                  >
                    Manage listings
                  </Link>
                </div>

                <div className={styles.listingGrid}>
                  {user.products?.map((l) => (
                    <Link
                      href={`/admin/products/${l._id}`}
                      key={l._id}
                      className={styles.listing}
                    >
                      <div className={`media mediaZoom ${styles.listingImg}`}>
                        <img src={l.image} alt={l.name} />
                        {l.status === "Sold" && (
                          <span className={styles.soldTag}>Sold</span>
                        )}
                      </div>
                      <h4>{l.name}</h4>
                      <span>{l.price}</span>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {filteredOrders.length > 0 && isSeller && (
              <section className={styles.card}>
                <div className={styles.cardHead}>
                  <h2>Orders to fulfill</h2>
                  <Link
                    target="_blank"
                    href="/admin/orders"
                    className={styles.cardLink}
                  >
                    View all
                  </Link>
                </div>
                <ul className={styles.rowList}>
                  {filteredOrders?.map((o, i) => (
                    <li className={styles.row} key={i}>
                      <div className={`media ${styles.rowMedia}`}>
                        <img src={o.productImage} alt={o.productName} />
                      </div>
                      <div className={styles.rowInfo}>
                        <span className={styles.rowTitle}>{o.productName}</span>
                        <span className={styles.rowMeta}>
                          For: {o.customerFirstName} {o.customerLastName}
                        </span>
                      </div>
                      <span
                        className={`badge ${o.status == "Pending" ? "badgePending" : o.status == "Processing" ? "badgeNeutral" : o.status == "Shipped" ? "badgeSuccess" : o.status == "Delivered" ? "badgeSuccess" : o.status == "Cancelled" ? "badgeCancel" : "badgePending"}`}
                      >
                        {o.status}
                      </span>
                      <button
                        onClick={(e) =>
                          handleConfirmationModal(
                            o._id,
                            "Processing",
                            o.customer,
                            o,
                            "Pending",
                          )
                        }
                        type="button"
                        className="btnOutline btnSm"
                      >
                        Mark processing
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {isBuyer && filteredOrderHistory.length > 0 && (
              <section className={styles.card}>
                <div className={styles.cardHead}>
                  <h2>Recent purchases</h2>
                  <Link href="/orders" className={styles.cardLink}>
                    View all
                  </Link>
                </div>
                <ul className={styles.rowList}>
                  {filteredOrderHistory?.map((o, i) => (
                    <li className={styles.row} key={i}>
                      <div className={`media ${styles.rowMedia}`}>
                        <img src={o.image} alt={o.name} />
                      </div>
                      <div className={styles.rowInfo}>
                        <span className={styles.rowTitle}>{o.name}</span>
                        <span className={styles.rowMeta}>
                          {dateFormatter.format(new Date(o.date))}
                        </span>
                      </div>
                      <span
                        className={`badge ${o.status == "Pending" ? "badgePending" : o.status == "Processing" ? "badgeNeutral" : o.status == "Shipped" ? "badgeSuccess" : o.status == "Delivered" ? "badgeSuccess" : o.status == "Cancelled" ? "badgeCancel" : "badgePending"}`}
                      >
                        {o.status}
                      </span>
                      <Link
                        href={`/products/${o.product}`}
                        target="_blank"
                        className="btnOutline btnSm"
                      >
                        Buy again
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Shown only to buyers who haven't started selling yet */}
            {!isSeller && (
              <section className={styles.sellPrompt}>
                <h2>Start selling on Emporium</h2>
                <p>
                  List pieces from your own wardrobe and reach buyers looking
                  for exactly what you have. Setup takes a few minutes.
                </p>
                <button
                  onClick={() => {
                    // handleChangeRole();
                    setIsSellerModalOpen(true);
                  }}
                  className="btnPrimary"
                >
                  Open a seller account
                </button>
              </section>
            )}
          </main>

          <aside className={styles.sideCol}>
            {isSeller && (
              <section className={styles.card}>
                <h3>About</h3>
                <p className={styles.bio}>{user.bio}</p>
              </section>
            )}

            {/* <section className={styles.card}>
              <h3>Verification</h3>
              <ul className={styles.verifyList}>
                <li>
                  <span className={styles.check}>✓</span> Email verified
                </li>
                <li>
                  <span className={styles.check}>✓</span> Phone verified
                </li>
                {isSeller && (
                  <li>
                    <span className={styles.check}>✓</span> Payout method added
                  </li>
                )}
                <li className={styles.pending}>
                  <span className={styles.dash}>–</span> ID not verified
                </li>
              </ul>
            </section> */}

            {/* {isSeller && (
              <section className={styles.card}>
                <h3>Seller performance</h3>
                <ul className={styles.metricList}>
                  {sellerMetrics.map((m) => (
                    <li key={m.label}>
                      <span>{m.label}</span>
                      <strong>{m.value}</strong>
                    </li>
                  ))}
                </ul>
              </section>
            )} */}

            <section className={styles.card}>
              <h3>Quick links</h3>
              <div className={styles.quickLinks}>
                {isSeller && <Link href="/admin/dashboard">Dashboard</Link>}
                {isBuyer && <Link href="/orders">Order history</Link>}
                {isBuyer && <Link href="/wishlist">Wishlist</Link>}
                {/* {isSeller && <Link href="#">Payouts</Link>}
                {isSeller && <Link href="#">Shipping settings</Link>} */}
                <Link href="/addresses">Addresses</Link>
                <div
                  className={styles.changePasswordButton}
                  onClick={() => setIsPasswordModalOpen(true)}
                >
                  Change password
                </div>

                <span
                  onClick={() => setIsLogoutModalOpen(true)}
                  className={styles.logout}
                >
                  Log out
                </span>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </>
  );
}
