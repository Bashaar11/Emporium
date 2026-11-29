"use client";
import SignInRequired from "@/components/SigninRequired";
import SellerOnly from "@/components/SellerOnly";
import { AppContext } from "@/store/AppContext";
import Image from "next/image";
import styles from "./page.module.css";
import { useContext, useRef, useState, useEffect } from "react";
import AdminSidebar from "@/components/AdminSidebar";
import { uploadProduct } from "../products.actions";
import { toast } from "sonner";
import { useUploadThing } from "@/lib/uploadthings";
import { MdDeleteOutline } from "react-icons/md";
import Loader from "@/components/Loader";
import { CiCirclePlus } from "react-icons/ci";

const defaultColors = [
  { color: "Ivory", hex: "#efe9dd" },
  { color: "Black", hex: "#171410" },
  { color: "Gray", hex: "#808080" },
  { color: "Rust", hex: "#9c5a3c" },
  { color: "Navy", hex: "#2b3550" },
];

const availableSizes = ["XS", "S", "M", "L", "XL"];

export default function AdminAddProductPage() {
  useEffect(() => {
    document.title = "Add Product | Emporium Seller";
  }, []);

  const {
    userData,
    isUserLoading,
    isUserError,
    setUserToken,
    productDefaultFormData,
  } = useContext(AppContext);

  const { startUpload } = useUploadThing("imageUploader");

  // Schema: [{ colorName: "", colorHex: "", sizes: [{ size: "", quantity: 0 }] }]
  const [variants, setVariants] = useState([]);
  const customColorRef = useRef();

  const [isUploadPending, setIsUploadPending] = useState(false);
  const [productFile, setProductFile] = useState(null);
  const [isDraft, setIsDraft] = useState(false);

  const [totalColors, setTotalColors] = useState(defaultColors);

  const previewUrl = productFile ? URL.createObjectURL(productFile) : null;

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleToggleColor = (colorObj) => {
    setVariants((prev) => {
      const exists = prev.some((v) => v.colorName === colorObj.color);
      if (exists) {
        return prev.filter((v) => v.colorName !== colorObj.color);
      }
      return [
        ...prev,
        {
          colorName: colorObj.color,
          colorHex: colorObj.hex,
          sizes: [],
        },
      ];
    });
  };

  const handleToggleSize = (colorName, size) => {
    setVariants((prev) =>
      prev.map((variant) => {
        if (variant.colorName !== colorName) return variant;

        const hasSize = variant.sizes.some((s) => s.size === size);
        const updatedSizes = hasSize
          ? variant.sizes.filter((s) => s.size !== size)
          : [...variant.sizes, { size, quantity: 0 }];

        return { ...variant, sizes: updatedSizes };
      }),
    );
  };

  const handleStockChange = (colorName, size, quantity) => {
    setVariants((prev) =>
      prev.map((variant) => {
        if (variant.colorName !== colorName) return variant;

        const updatedSizes = variant.sizes.map((s) => {
          if (s.size !== size) return s;
          return { ...s, quantity: Number(quantity) };
        });

        return { ...variant, sizes: updatedSizes };
      }),
    );
  };

  const handleAddCustomColor = () => {
    const hexRegex = /^#?([0-9A-F]{3}|[0-9A-F]{4}|[0-9A-F]{6}|[0-9A-F]{8})$/i;
    const inputVal = customColorRef.current?.value || "";

    const [rawName, rawHex] = inputVal.split(",");
    if (!rawName || !rawHex) {
      toast.error("Format: Name,#HEX (e.g. Yellow,#FFFF00)");
      return;
    }

    const colorName = rawName.trim();
    let colorCode = rawHex.trim();
    if (!colorCode.startsWith("#")) colorCode = `#${colorCode}`;

    if (!hexRegex.test(colorCode)) {
      toast.error("Invalid HEX code");
      return;
    }

    setTotalColors((prev) => [...prev, { color: colorName, hex: colorCode }]);
    handleToggleColor({ color: colorName, hex: colorCode });
    customColorRef.current.value = "";
  };

  const handleUploadProduct = async (formData) => {
    let productImgUrl = "";

    if (productFile) {
      const res = await startUpload([productFile]);
      if (res?.[0]) {
        productImgUrl = res[0].ufsUrl || res[0].url;
      }
    }

    if (!isDraft) {
      if (variants.length === 0) {
        throw new Error("Select at least one color.");
      }
      const missingSizes = variants.some((v) => v.sizes.length === 0);
      if (missingSizes) {
        throw new Error("Select sizes for each selected color.");
      }
    }

    await uploadProduct(productImgUrl, variants, formData);
  };

  async function handleFormAction(formData) {
    setIsUploadPending(true);
    try {
      toast.promise(handleUploadProduct(formData), {
        loading: "Uploading product...",
        success: () => {
          setUserToken((prev) => !prev);
          return "Product uploaded.";
        },
        error: (error) => error.message || "Failed to upload product.",
      });
    } catch (err) {
    } finally {
      setIsUploadPending(false);
    }
  }

  if (isUserLoading) return <Loader />;
  if (isUserError) return <SignInRequired />;
  if (userData.role === "buyer") return <SellerOnly />;

  return (
    <div className={styles.shell}>
      <AdminSidebar active="products" />

      <main className={styles.main}>
        <form action={handleFormAction}>
          <header className={styles.topbar}>
            <h1>Add product</h1>
            <button
              disabled={isUploadPending}
              type="submit"
              className={`btnPrimary ${styles.publishBtn}`}
            >
              Publish product
            </button>
          </header>

          <div className={styles.layout}>
            <div className={styles.leftCol}>
              <section className={styles.card}>
                <h3>General information</h3>
                <div className="field">
                  <label>Product name</label>
                  <input
                    defaultValue={
                      productDefaultFormData ? productDefaultFormData.name : ""
                    }
                    name="product_name"
                    type="text"
                    required={!isDraft}
                    placeholder="e.g. Wool Overcoat"
                  />
                </div>
                <div className="field">
                  <label>Description</label>
                  <textarea
                    defaultValue={
                      productDefaultFormData
                        ? productDefaultFormData.description
                        : ""
                    }
                    name="description"
                    placeholder="Describe the fabric, fit and details of this product."
                  />
                </div>
                <div className="row2">
                  <div className="field">
                    <label>Category</label>
                    <select
                      required={!isDraft}
                      defaultValue={
                        productDefaultFormData
                          ? productDefaultFormData.category
                          : ""
                      }
                      name="category"
                    >
                      <option value="" disabled>
                        Select category
                      </option>
                      <option>Menswear</option>
                      <option>Womenswear</option>
                      <option>Accessories</option>
                      <option>Footwear</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Status</label>
                    <select
                      onChange={(e) => setIsDraft(e.target.value === "draft")}
                      required
                      name="status"
                      defaultValue="active"
                    >
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>
              </section>

              <section className={styles.card}>
                <h3>Pricing</h3>
                <div className="field">
                  <label>Price</label>
                  <input
                    defaultValue={
                      productDefaultFormData ? productDefaultFormData.price : ""
                    }
                    required={!isDraft}
                    name="price"
                    type="number"
                    placeholder="$0.00"
                  />
                </div>
              </section>

              <section className={styles.card}>
                <h3>Variants & Inventory</h3>

                <div className="field">
                  <label>Colors</label>
                  <div className={styles.tagRow}>
                    {totalColors.map((c) => {
                      const isSelected = variants.some(
                        (v) => v.colorName === c.color,
                      );
                      return (
                        <button
                          type="button"
                          key={c.color}
                          onClick={() => handleToggleColor(c)}
                          style={{
                            color: isSelected ? "var(--paper)" : "var(--ink)",
                            backgroundColor: isSelected
                              ? "var(--ink)"
                              : "transparent",
                          }}
                          className={styles.tag}
                        >
                          {c.color}
                          <span
                            style={{ backgroundColor: c.hex }}
                            className={styles.colorBadge}
                          ></span>
                        </button>
                      );
                    })}

                    <div className={styles.customInputWrapper}>
                      <input
                        ref={customColorRef}
                        type="text"
                        placeholder="Yellow,#FFFF00"
                        className={styles.colorInput}
                      />
                      <span
                        onClick={handleAddCustomColor}
                        className={styles.inputPlus}
                      >
                        <CiCirclePlus />
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sizes and Stock Options per Color */}
                {variants.map((v) => (
                  <div key={v.colorName} className={styles.variantBlock}>
                    <div className={styles.variantHeader}>
                      <span
                        style={{ backgroundColor: v.colorHex }}
                        className={styles.colorBadgeInline}
                      ></span>
                      <h4>{v.colorName} Configuration</h4>
                    </div>

                    <div className="field">
                      <label>Select Sizes for {v.colorName}</label>
                      <div className={styles.tagRow}>
                        {availableSizes.map((s) => {
                          const isSizeSelected = v.sizes.some(
                            (sz) => sz.size === s,
                          );
                          return (
                            <button
                              type="button"
                              key={s}
                              onClick={() => handleToggleSize(v.colorName, s)}
                              style={{
                                color: isSizeSelected
                                  ? "var(--paper)"
                                  : "var(--ink)",
                                backgroundColor: isSizeSelected
                                  ? "var(--ink)"
                                  : "transparent",
                              }}
                              className={styles.tag}
                            >
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {v.sizes.length > 0 && (
                      <div className={styles.stockGrid}>
                        {v.sizes.map((sObj) => (
                          <div key={sObj.size} className="field">
                            <label>Stock ({sObj.size})</label>
                            <input
                              type="number"
                              min="0"
                              placeholder="0"
                              value={sObj.quantity ?? 0}
                              onChange={(e) =>
                                handleStockChange(
                                  v.colorName,
                                  sObj.size,
                                  e.target.value,
                                )
                              }
                              required={!isDraft}
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </section>
            </div>

            <aside className={styles.side}>
              <section className={styles.card}>
                <h3>Product images</h3>
                {previewUrl ? (
                  <div className={styles.imagePreview}>
                    {/* Positioned 4:5 container with unoptimized blob URL */}
                    <Image
                      src={previewUrl}
                      alt="Preview"
                      fill
                      unoptimized
                      sizes="300px"
                      className={styles.previewImg}
                    />
                    <span
                      onClick={() => setProductFile(null)}
                      className={styles.deletePicIcon}
                    >
                      <MdDeleteOutline />
                    </span>
                  </div>
                ) : (
                  <>
                    <label
                      htmlFor="productImgInput"
                      className={styles.customFileInput}
                    >
                      <span>Click to upload</span>
                      <span className={styles.dropHint}>Maximum 4MB</span>
                    </label>
                    <input
                      required={!isDraft}
                      type="file"
                      id="productImgInput"
                      accept="image/*"
                      className="hiddenFileInput"
                      onChange={(e) =>
                        setProductFile(e.target.files?.[0] || null)
                      }
                    />
                  </>
                )}
              </section>
            </aside>
          </div>
        </form>
      </main>
    </div>
  );
}