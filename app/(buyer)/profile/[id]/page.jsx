"use client";

import Link from "next/link";
import Image from "next/image";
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

  const [profileImgError, setProfileImgError] = useState(false);

  useEffect(() => {
    setProfileImgError(false);
  }, [user?.profilePic]);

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
      [...orderHistory]
        .sort((a, b) => getLatestTime(b) - getLatestTime(a))
        .slice(0, 3),
    );
  }, [userData, orderHistory, isUserLoading, isOrderHistoryLoading]);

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
  if (isError || !user) return <NoUserFound />;

  const isBuyer = user.role == "buyer" || user.role == "seller";
  const isSeller = user.role == "seller";

  const displayName = isSeller
    ? user.storeName
    : `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User";
  const avatarInitial = displayName.charAt(0).toUpperCase() || "U";
  const hasValidProfilePic =
    typeof user.profilePic === "string" && user.profilePic.trim() !== "";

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

  return (
    <>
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
        {/* Positioned wrapper required for next/image fill */}
        <div className={`media ${styles.coverMedia}`}>
          {user.storeBanner && user.storeBanner.trim() !== "" ? (
            <Image
              src={getSafeImageSrc(user.storeBanner, "/placeholder.jpg")}
              alt="Profile cover"
              fill
              priority
              sizes="100vw"
            />
          ) : (
            <div className="blackPlaceholder"></div>
          )}
        </div>
      </header>

      <div className="container">
        <section className={styles.identity}>
          {/* Positioned circular wrapper required for next/image fill */}
          <div className={`media ${styles.avatar}`}>
            {!profileImgError && hasValidProfilePic ? (
              <Image
                src={getSafeImageSrc(user.profilePic, "/placeholder.jpg")}
                alt={displayName}
                fill
                sizes="112px"
                onError={() => setProfileImgError(true)}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "var(--ink)",
                  color: "var(--paper)",
                  fontSize: "36px",
                  fontWeight: 500,
                }}
              >
                {avatarInitial}
              </div>
            )}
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
              className="btnPrimary btnSm"
            >
              Edit account
            </div>
          </div>
        </section>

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
                        <Image
                          src={getSafeImageSrc(l.image, "/placeholder.jpg")}
                          alt={l.name || "Product"}
                          fill
                          sizes="(max-width: 680px) 50vw, 25vw"
                        />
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
                        <Image
                          src={getSafeImageSrc(o.productImage, "/placeholder.jpg")}
                          alt={o.productName || "Product"}
                          fill
                          sizes="46px"
                        />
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
                        onClick={() =>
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
                        <Image
                          src={getSafeImageSrc(o.image, "/placeholder.jpg")}
                          alt={o.name || "Product"}
                          fill
                          sizes="46px"
                        />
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

            <section className={styles.card}>
              <h3>Quick links</h3>
              <div className={styles.quickLinks}>
                {isSeller && <Link href="/admin/dashboard">Dashboard</Link>}
                {isBuyer && <Link href="/orders">Order history</Link>}
                {isBuyer && <Link href="/wishlist">Wishlist</Link>}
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