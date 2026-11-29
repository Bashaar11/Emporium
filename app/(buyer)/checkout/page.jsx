"use client";

import Link from "next/link";
import styles from "./page.module.css";
import { useContext, useEffect, useState } from "react";
import { AppContext } from "@/store/AppContext";
import Loader from "@/components/Loader";
import SignInRequired from "@/components/SigninRequired";
import {
  deleteAddress,
  getUserAddresses,
  purchaseProduct,
} from "./checkout.actions";
import { toast } from "sonner";
import { MdCancel } from "react-icons/md";
import { useQuery } from "@tanstack/react-query";


export default function CheckoutPage() {
  useEffect(() => {
  document.title = "Checkout | Emporium";
}, []);

  const {
    checkoutItems,
    userData,
    isUserLoading,
    isUserError,
    setUserToken,
    setCheckoutItems,
    userToken,
  } = useContext(AppContext);


  const { data: savedAddresses, isLoading } = useQuery({
    queryKey: ["addresses", userToken],
    queryFn: getUserAddresses,
  });

  const [subTotal, setSubTotal] = useState(0);
  const [sellers, setSellers] = useState([]);

  // Address selection state
  const [selectedAddress, setSelectedAddress] = useState();
  const [selectedAddressType, setSelectedAddressType] = useState();
  const [customAddress, setCustomAddress] = useState();

  useEffect(() => {
    if (!checkoutItems || !savedAddresses) return;

    checkoutItems.map((item) => {
      setSubTotal((prev) => prev + item.totalPrice);
      setSellers((prev) => [...prev, item.seller]);
    });

    setSelectedAddress(
      savedAddresses.length > 0
        ? savedAddresses[0]
        : {
            firstName: userData?.firstName || "",
            lastName: userData?.lastName || "",
            street: "",
            city: "",
            zip: "",
          },
    );

    if(savedAddresses.length <= 0)setSelectedAddressType("new")
  }, [checkoutItems, savedAddresses]);

  const uniqueSellersCount = [...new Set(sellers)].length;
  const shippingCost = uniqueSellersCount * 50;
  const total = subTotal + shippingCost;

  if (isUserLoading || isLoading) return <Loader />;
  if (isUserError) return <SignInRequired />;

  async function handlePurchaseProduct() {
    let updatedAddresses;
    if (customAddress) {
      if (
        !customAddress.firstName ||
        customAddress.firstName == "" ||
        customAddress.lastName == "" ||
        !customAddress.lastName
      ) {
        if (!customAddress.firstName || customAddress.firstName == "") {
          updatedAddresses = [
            ...savedAddresses,
            {
              ...customAddress,
              firstName: userData.firstName,
            },
          ];
        }
        if (!customAddress.lastName || customAddress.lastName == "") {
          updatedAddresses = [
            ...savedAddresses,
            {
              ...customAddress,
              lastName: userData.lastName,
            },
          ];
        }
      } else {
        updatedAddresses = [...savedAddresses, customAddress];
      }
    } else {
      updatedAddresses = [...savedAddresses];
    }

    let updatedSelectedAddress;
    if (
      !selectedAddress.firstName ||
      selectedAddress.firstName == "" ||
      selectedAddress.lastName == "" ||
      !selectedAddress.lastName
    ) {
      if (!selectedAddress.firstName || selectedAddress.firstName == "") {
        updatedSelectedAddress = {
          ...selectedAddress,
          firstName: userData.firstName,
        };
      }
      if (!selectedAddress.lastName || selectedAddress.lastName == "") {
        updatedSelectedAddress = {
          ...selectedAddress,
          lastName: userData.lastName,
        };
      }
    } else {
      updatedSelectedAddress = selectedAddress;
    }

    const formData = {
      checkoutItems,
      subTotal,
      shippingCost,
      total,
      updatedSelectedAddress,
      updatedAddresses,
    };

    try {
      toast.promise(purchaseProduct(formData), {
        loading: "Placing order...",
        success: () => {
          setCheckoutItems([]);
          setUserToken((prev) => !prev);
          return "Order placed.";
        },
        error: (err) => {
          return err.message || "Failed to place order.";
        },
      });
    } catch (err) {}
  }
  
  return (
    <div
      style={{
        minHeight: !checkoutItems || (checkoutItems.length == 0 && "unset"),
      }}
      className={styles.page}
    >
      {!checkoutItems || checkoutItems.length == 0 ? (
        <div className={styles.emptyCart}>
          <h2>Your checkout is empty</h2>
          <p>You haven't selected any items for checkout yet.</p>
          <Link href="/shop" className="btnPrimary">
            Explore Products
          </Link>
        </div>
      ) : (
        <>
          <div className={`container ${styles.layout}`}>
            <div className={styles.form}>
              <section className={styles.section}>
                <h2>Shipping address</h2>

                {/* Saved Address Selection Cards */}
                {savedAddresses.length > 0 && (
                  <div className={styles.savedAddresses}>
                    {savedAddresses.map((addr, i) => (
                      <label
                        key={i}
                        className={`${styles.addressCard} ${
                          selectedAddress === addr
                            ? styles.addressCardActive
                            : ""
                        }`}
                      >
                        <span
                          onClick={() => {
                            deleteAddress(addr._id);
                            setUserToken((prev) => !prev);
                          }}
                          className={styles.addressCross}
                        >
                          <MdCancel />
                        </span>
                        <input
                          type="radio"
                          name="selectedAddress"
                          // value={addr._id}
                          checked={selectedAddressType === addr._id}
                          onChange={() => {
                            setSelectedAddressType(addr._id);
                            setSelectedAddress(addr);
                            setCustomAddress();
                          }}
                        />
                        <div className={styles.addressCardDetails}>
                          {/* <span className={styles.addressBadge}>
                            {addr.label}
                          </span> */}
                          <p className={styles.addressText}>
                            {addr.firstName} {addr.lastName}
                            <br />
                            {addr.street}, {addr.city} {addr.zip}
                          </p>
                        </div>
                      </label>
                    ))}

                    <label
                      className={`${styles.addressCard} ${
                        selectedAddressType === "new"
                          ? styles.addressCardActive
                          : ""
                      }`}
                    >
                      <input
                        type="radio"
                        name="selectedAddress"
                        value="new"
                        checked={selectedAddressType === "new"}
                        onChange={() => {
                          setSelectedAddressType("new");
                          setSelectedAddress();
                        }}
                      />
                      <div className={styles.addressCardDetails}>
                        <span className={styles.addressBadge}>+ New</span>
                        <p className={styles.addressText}>
                          Add a new shipping address
                        </p>
                      </div>
                    </label>
                  </div>
                )}

                {/* Show custom form if user chooses 'New Address' or has no saved addresses */}
                {selectedAddressType === "new" && (
                  <div className={styles.newAddressForm}>
                    <div className="row2">
                      <div className="field">
                        <label>
                          Recepients's First Name{" "}
                          <span className={styles.inputStar}> *</span>
                        </label>
                        <input
                          onChange={(e) => {
                            setCustomAddress({
                              ...customAddress,
                              firstName: e.target.value,
                            });

                            setSelectedAddress({
                              ...selectedAddress,
                              firstName: e.target.value,
                            });
                          }}
                          type="text"
                          placeholder="Jane"
                        />
                      </div>
                      <div className="field">
                        <label>
                          Recepients's Last Name{" "}
                          <span className={styles.inputStar}> *</span>
                        </label>
                        <input
                          onChange={(e) => {
                            setCustomAddress({
                              ...customAddress,
                              lastName: e.target.value,
                            });

                            setSelectedAddress({
                              ...selectedAddress,
                              lastName: e.target.value,
                            });
                          }}
                          type="text"
                          placeholder="Doe"
                        />
                      </div>
                    </div>
                    <div className="field">
                      <label>
                        Street address{" "}
                        <span className={styles.inputStar}> *</span>
                      </label>
                      <input
                        onChange={(e) => {
                          setCustomAddress({
                            ...customAddress,
                            street: e.target.value,
                          });

                          setSelectedAddress({
                            ...customAddress,
                            street: e.target.value,
                          });
                        }}
                        type="text"
                        placeholder="123 Market Street, Apt 4B"
                      />
                    </div>
                    <div className="row2">
                      <div className="field">
                        <label>
                          City <span className={styles.inputStar}> *</span>
                        </label>
                        <input
                          onChange={(e) => {
                            setCustomAddress({
                              ...customAddress,
                              city: e.target.value,
                            });

                            setSelectedAddress({
                              ...selectedAddress,
                              city: e.target.value,
                            });
                          }}
                          type="text"
                          placeholder="San Francisco"
                        />
                      </div>
                      <div className="field">
                        <label>ZIP code</label>
                        <input
                          onChange={(e) => {
                            setCustomAddress({
                              ...customAddress,
                              zip: e.target.value,
                            });

                            setSelectedAddress({
                              ...selectedAddress,
                              zip: e.target.value,
                            });
                          }}
                          type="number"
                          placeholder="94103"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </section>

              {/* <section className={styles.section}>
                <h2>Payment method</h2>
                <div className={styles.payOptions}>
                  <label className={styles.payOption}>
                    <input type="radio" name="pay" defaultChecked /> Credit /
                    Debit card
                  </label>
                  <label className={styles.payOption}>
                    <input type="radio" name="pay" /> PayPal
                  </label>
                </div>
                <div className="row2">
                  <div className="field">
                    <label>Card number</label>
                    <input type="text" placeholder="1234 5678 9012 3456" />
                  </div>
                  <div className="field">
                    <label>Name on card</label>
                    <input type="text" placeholder="Jane Doe" />
                  </div>
                </div>
                <div className="row2">
                  <div className="field">
                    <label>Expiry date</label>
                    <input type="text" placeholder="MM / YY" />
                  </div>
                  <div className="field">
                    <label>CVC</label>
                    <input type="text" placeholder="123" />
                  </div>
                </div>
              </section> */}
            </div>

            <aside className={styles.summary}>
              <h3>Order summary</h3>
              {checkoutItems.map((item, i) => (
                <div key={i} className={styles.item}>
                  <div className={styles.itemMedia}>
                    <img
                      src={item.image || "/placeholder.jpg"}
                      alt={item.name}
                      className={styles.itemImg}
                    />
                  </div>
                  <div className={styles.itemInfo}>
                    <span>{item.name}</span>
                    <span className={styles.itemMeta}>
                      {item.colorName} / {item.size} × {item.quantity}
                    </span>
                  </div>
                  <span>${item.totalPrice}</span>
                </div>
              ))}

              <div className={styles.totals}>
                <div className={styles.summaryRow}>
                  <span>Subtotal</span>
                  <span>${subTotal || 0}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span>Shipping</span>
                  <span>${shippingCost || 0}</span>
                </div>
                <div className={styles.total}>
                  <span>Total</span>
                  <span>${total || 0}</span>
                </div>
              </div>

              <button
                onClick={() => handlePurchaseProduct()}
                type="button"
                className="btnPrimary btnBlock"
              >
                Place order
              </button>
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
