"use client";
import Link from "next/link";
import Image from "next/image";
import styles from "./page.module.css";
import SignInRequired from "@/components/SigninRequired";
import Loader from "@/components/Loader";
import { useQuery } from "@tanstack/react-query";
import { deleteCartItem, getCart } from "./cart.actions";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "@/store/AppContext";
import { toast } from "sonner";
import { IoCartOutline } from "react-icons/io5";
import { useRouter } from "next/navigation";

export default function CartPage() {
  useEffect(() => {
    document.title = "Shopping Cart | Emporium";
  }, []);
  const router = useRouter();

  const {
    userData,
    isUserLoading,
    isUserError,
    userToken,
    setUserToken,
    setCheckoutItems,
  } = useContext(AppContext);

  const [subTotal, setSubTotal] = useState(0);
  const [sellers, setSellers] = useState([]);
  const { data, isLoading, isError } = useQuery({
    queryKey: ["cart", userToken],
    queryFn: getCart,
  });

  useEffect(() => {
    if (!data) return;

    data.map((item) => {
      if (item.status.toLowerCase().includes("out of stock")) {
        return;
      } else {
        setSubTotal((prev) => prev + item.totalPrice);
        setSellers((prev) => [...prev, item.seller]);
      }
    });
  }, [data]);

  if (isLoading || isUserLoading) return <Loader />;
  if (isUserError) return <SignInRequired />;

  const uniqueSellersCount = [...new Set(sellers)].length;
  const shippingCost = uniqueSellersCount * 50;

  async function handleDeleteCartItem(id) {
    try {
      toast.promise(deleteCartItem(id), {
        loading: "Removing product...",
        success: () => {
          setUserToken((prev) => !prev);
          return "Product removed.";
        },
        error: "Failed to remove product.",
      });
    } catch (err) {}
  }

  const handleCheckout = (cartItems) => {
    setCheckoutItems((prev) => [...new Set([...prev, ...cartItems])]);
    router.push("/checkout");
  };

  return (
    <>
      <div className="container">
        <div className={styles.pageHeader}>
          <h1>Shopping cart</h1>
          <p>{data?.length || 0} items in your cart</p>
        </div>

        {!data || data.length === 0 ? (
          <div className={styles.emptyCart}>
            <div className={styles.emptyIcon}>
              <IoCartOutline />
            </div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added anything to your cart yet.</p>
            <Link href="/shop" className="btnPrimary">
              Explore Products
            </Link>
          </div>
        ) : (
          <div className={styles.layout}>
            <div className={styles.list}>
              {data?.map((item, i) => (
                <div
                  className={`${styles.row} ${item.status.toLowerCase().includes("out of stock") && styles.sold}`}
                  key={i}
                >
                  {item.status != "active" && (
                    <span className={styles.statusTag}>{item.status}</span>
                  )}
                  {/* Positioned 4:5 container required for next/image fill */}
                  <Link
                    target="_blank"
                    href={`/product/${item.product}`}
                    className={`media ${styles.rowMedia}`}
                  >
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 560px) 80px, 100px"
                    />
                  </Link>

                  <div className={styles.rowInfo}>
                    <h3 className={styles.productTitle}>{item.name}</h3>

                    {/* Variant & Details Metadata */}
                    <div className={styles.metaRow}>
                      {item.colorName && (
                        <span className={styles.badge}>
                          {item.colorHex && (
                            <span
                              className={styles.colorDot}
                              style={{ backgroundColor: item.colorHex }}
                            />
                          )}
                          {item.colorName}
                        </span>
                      )}
                      {item.size && (
                        <span className={styles.badge}>Size: {item.size}</span>
                      )}
                      {item.quantity && (
                        <span className={styles.badge}>
                          Qty: {item.quantity}
                        </span>
                      )}
                    </div>

                    <div className={styles.actionsGroup}>
                      {/* Link directly to product page for editing variant/quantity */}
                      <Link
                        target="_blank"
                        href={`/product/${item.product}`}
                        className={styles.editBtn}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                        Edit
                      </Link>

                      <span className={styles.actionDivider}>•</span>

                      <button
                        onClick={() => handleDeleteCartItem(item.product)}
                        type="button"
                        className={styles.removeLink}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className={styles.rowPrice}>${item.totalPrice}</div>
                </div>
              ))}

              <Link href="/shop" className={styles.continue}>
                ← Continue shopping
              </Link>
            </div>

            <aside className={styles.summary}>
              <h3>Order summary</h3>

              <div className={styles.summaryRow}>
                <span>Subtotal</span>
                <span>${subTotal || 0}</span>
              </div>

              <div className={styles.summaryRow}>
                <span>
                  Estimated Shipping
                  {uniqueSellersCount > 1 && (
                    <small className={styles.sellerNote}>
                      ({uniqueSellersCount} sellers)
                    </small>
                  )}
                </span>
                <span>${shippingCost || 0}</span>
              </div>

              <div className={styles.total}>
                <span>Total</span>
                <span>${subTotal + shippingCost || 0}</span>
              </div>

              <button
                onClick={() => handleCheckout(data)}
                className="btnPrimary btnBlock"
              >
                Proceed to Checkout
              </button>
            </aside>
          </div>
        )}
      </div>
    </>
  );
}