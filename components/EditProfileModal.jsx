"use client";

import { useContext, useEffect, useState } from "react";
import styles from "./Modals.module.css";
import { UploadButton, useUploadThing } from "@/lib/uploadthings";
import { AppContext } from "@/store/AppContext";
import { toast } from "sonner";
import { editProfile } from "@/app/(buyer)/profile/[id]/profile.actions";
import { useRouter } from "next/navigation";

export function EditProfileModal({ isOpen, onClose, user, userId, onSave }) {
  const { setUserToken } = useContext(AppContext);
  const router = useRouter();

  const isSeller = user.role == "seller";

  const [profileFile, setProfileFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [isPending, setIsPending] = useState(false);

  const { startUpload } = useUploadThing("imageUploader");

  useEffect(() => {
    if (!isOpen) return;
    // document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      // document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, onClose]);

  async function handleEditAccount(formData) {
    let profileImgUrl = "";
    let bannerImgUrl = "";

    // 1. Upload profile image only if a file was selected
    if (profileFile) {
      const res = await startUpload([profileFile]);
      if (res?.[0]) {
        profileImgUrl = res[0].ufsUrl || res[0].url;
      }
    }

    // 2. Upload banner image only if a file was selected
    if (bannerFile) {
      const res = await startUpload([bannerFile]);
      if (res?.[0]) {
        bannerImgUrl = res[0].ufsUrl || res[0].url;
      }
    }

    // 3. Trigger Server Action with uploaded URLs and form data
    await editProfile(profileImgUrl, bannerImgUrl, formData, userId);
  }

  const handleFormAction = async (formData) => {
    setIsPending(true);
    try {
      toast.promise(handleEditAccount(formData), {
        loading: "Updating account...",
        success: async () => {
          setUserToken((prev) => !prev);
          onClose();
          onSave();
          router.refresh();
          return "Account updated.";
        },
        error: (err) => err?.message || "Failed to update account.",
      });
    } catch (err) {
    } finally {
      setIsPending(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>

        <form action={handleFormAction} className={styles.form}>
          <div>
            <h2 className={styles.title}>Edit Profile</h2>
            <p className={styles.subtitle}>
              Update your public identity on Emporium.
            </p>
          </div>

          <label htmlFor="profileInput" className="customFileInput">
            Change Profile
          </label>
          <input
            type="file"
            id="profileInput"
            accept="image/*"
            className="hiddenFileInput"
            onChange={(e) => setProfileFile(e.target.files?.[0] || null)}
          />
          {/* <UploadButton
            className="uploadBtnWrapper"
            endpoint="imageUploader"
            onClientUploadComplete={(res) => {
              setProfileImgUrl(res[0].ufsUrl || res[0].url);
            }}
            onUploadError={(error) => {
              alert(`ERROR! ${error.message}`);
            }}
            content={{
              button({ ready, isUploading, uploadProgress }) {
                if (isUploading) {
                  return `${uploadProgress}%`;
                }
                if (ready) return "Change Profile";
                return "Loading...";
              },
              allowedContent() {
                return "";
              },
            }}
            appearance={{
              button: "uploadBtn",
              allowedContent: {
                display: "none",
              },
            }}
          /> */}

          <div className={styles.row}>
            <div className={styles.field}>
              <label>First name</label>
              <input
                name="first_name"
                type="text"
                defaultValue={user.firstName}
                required
              />
            </div>
            <div className={styles.field}>
              <label>Last name</label>
              <input
                name="last_name"
                type="text"
                defaultValue={user.lastName}
                required
              />
            </div>
          </div>

          {/* <div className={styles.field}>
            <label>Location</label>
            <input
              type="text"
              placeholder="e.g. San Francisco, CA"
              value={formData.location}
              onChange={(e) =>
                setFormData({ ...formData, location: e.target.value })
              }
            />
          </div> */}

          {/* Seller options */}
          {isSeller && (
            <div className={styles.storeOptionsWrapper}>
              <div>
                <h2 className={styles.title}>Edit Store</h2>
                <p className={styles.subtitle}>
                  Update your Emporium seller profile.
                </p>
              </div>

              <label htmlFor="bannerInput" className="customFileInput">
                Change Banner
              </label>
              <input
                type="file"
                id="bannerInput"
                accept="image/*"
                className="hiddenFileInput"
                onChange={(e) => setBannerFile(e.target.files?.[0] || null)}
              />
              {/* <UploadButton
                className="uploadBtnWrapper"
                endpoint="imageUploader"
                onClientUploadComplete={(res) => {
                  setBannerImgUrl(res[0].ufsUrl || res[0].url);
                }}
                onUploadError={(error) => {
                  alert(`ERROR! ${error.message}`);
                }}
                content={{
                  button({ ready, isUploading, uploadProgress }) {
                    if (isUploading) {
                      return `${uploadProgress}%`;
                    }
                    if (ready) return "Change Banner";
                    return "Loading...";
                  },
                  allowedContent() {
                    return "";
                  },
                }}
                appearance={{
                  button: "uploadBtn",
                  allowedContent: {
                    display: "none",
                  },
                }}
              /> */}
              <div className="field">
                <label>Store name</label>
                <input
                  defaultValue={user.storeName}
                  name="store_name"
                  type="text"
                  required
                  placeholder="e.g. Doe & Thread"
                />
              </div>

              <div className="row2">
                <div className="field">
                  <label>Primary category</label>
                  <select
                    name="primary_category"
                    required
                    defaultValue={user.primaryCategory}
                  >
                    <option value="" disabled>
                      Select a category
                    </option>
                    <option>Womenswear</option>
                    <option>Menswear</option>
                    <option>Accessories</option>
                    <option>Footwear</option>
                    <option>Mixed / general</option>
                  </select>
                </div>
                <div className="field">
                  <label>Payout method</label>
                  <select
                    name="payout_method"
                    required
                    defaultValue={user.payoutMehtod}
                  >
                    <option value="" disabled>
                      Select a method
                    </option>
                    <option>Bank transfer</option>
                    <option>PayPal</option>
                  </select>
                </div>
              </div>

              <div className="row2">
                <div className="field">
                  <label>Contact email</label>
                  <input
                    name="store_email"
                    type="email"
                    defaultValue={user.email}
                    required
                    placeholder="you@example.com"
                  />
                </div>
                <div className="field">
                  <label>Phone number</label>
                  <input
                    defaultValue={user.phone}
                    name="phone"
                    type="tel"
                    placeholder="+1 415 555 0192"
                  />
                </div>
              </div>

              <div className="field">
                <label>Shop bio</label>
                <textarea
                  defaultValue={user.bio}
                  name="bio"
                  placeholder="A couple of sentences about what you sell."
                />
              </div>
            </div>
          )}

          <div className={styles.actions}>
            <button
              type="button"
              onClick={onClose}
              className="btnOutline btnSm"
              disabled={isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btnPrimary btnSm"
              disabled={isPending}
            >
              {isPending ? "Saving..." : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
