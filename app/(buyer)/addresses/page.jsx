"use client";

import { useContext, useState, useEffect } from "react";
import styles from "./page.module.css";
import { AppContext } from "@/store/AppContext";
import Loader from "@/components/Loader";
import SignInRequired from "@/components/SigninRequired";
import { getUserAddresses } from "../checkout/checkout.actions";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { deleteAddress, addAddress } from "./addresses.actions";


export default function AddressesPage() {
  useEffect(() => {
  document.title = "Saved Addresses | Emporium";
}, []);

  const [isModalOpen, setIsModalOpen] = useState(false);

  const { isUserLoading, isUserError, userToken, setUserToken } =
    useContext(AppContext);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["addresses", userToken],
    queryFn: getUserAddresses,
  });

  if (isLoading || isUserLoading) return <Loader />;
  if (isUserError) return <SignInRequired />;

  async function handleDeleteAddress(id) {
    try {
      toast.promise(deleteAddress(id), {
        loading: "Deleting address...",
        success: () => {
          setUserToken((prev) => !prev);
          return "Address deleted.";
        },
        error: "Failed to delete address.",
      });
    } catch (err) {}
  }

  async function handleAddAddress(formData) {
    try {
      toast.promise(addAddress(formData), {
        loading: "Adding address...",
        success: () => {
          setIsModalOpen(false);
          setUserToken((prev) => !prev);
          return "Address added.";
        },
        error: "Failed to add address.",
      });
    } catch (err) {}
  }

  return (
    <div className={`container ${styles.pageContainer}`}>
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.title}>Saved Addresses</h1>
          <p className={styles.subtitle}>
            Manage your delivery locations for faster checkout.
          </p>
        </div>
        <button className={styles.addBtn} onClick={() => setIsModalOpen(true)}>
          + Add New Address
        </button>
      </div>

      <div className={styles.addressGrid}>
        {data?.map((addr) => (
          <div key={addr._id} className={styles.addressCard}>
            <div className={styles.cardHeader}>
              <h3 className={styles.personName}>
                {addr.firstName} {addr.lastName}
              </h3>
              <button
                onClick={() => handleDeleteAddress(addr._id)}
                className={styles.deleteBtn}
                title="Delete Address"
              >
                Delete
              </button>
            </div>
            <div className={styles.cardBody}>
              <p className={styles.street}>{addr.street}</p>
              <p className={styles.cityZip}>
                {addr.city}
                <span className={styles.zip}>
                  {addr.zip ? `, ${addr.zip}` : ""}
                </span>
              </p>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>Add New Address</h2>
              <button
                className={styles.closeBtn}
                onClick={() => setIsModalOpen(false)}
              >
                &times;
              </button>
            </div>

            <form action={handleAddAddress} className={styles.form}>
              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>First Name</label>
                  <input name="firstName" type="text" placeholder="John" required />
                </div>
                <div className={styles.formGroup}>
                  <label>Last Name</label>
                  <input name="lastName" type="text" placeholder="Doe" required />
                </div>
              </div>

              <div className={styles.formGroup}>
                <label>Street Address</label>
                <input
                 name="street"
                  type="text"
                  placeholder="Street name, house/apartment number"
                  required
                />
              </div>

              <div className={styles.formRow}>
                <div className={styles.formGroup}>
                  <label>City</label>
                  <input name="city" type="text" placeholder="Faisalabad" required />
                </div>
                <div className={styles.formGroup}>
                  <label>ZIP / Postal Code</label>
                  <input name="zip" type="number" placeholder="38000" />
                </div>
              </div>

              <div className={styles.modalActions}>
                <button
                  type="button"
                  className={styles.cancelBtn}
                  onClick={() => setIsModalOpen(false)}
                >
                  Cancel
                </button>
                <button type="submit" className={styles.saveBtn}>
                  Save Address
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
