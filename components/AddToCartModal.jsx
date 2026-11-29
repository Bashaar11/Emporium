"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./AddToCartModal.module.css";
import { MdClose } from "react-icons/md";
import { FiMinus, FiPlus, FiShoppingBag } from "react-icons/fi";

export default function AddToCartModal({
  product,
  isOpen,
  onClose,
  onAddToCart,
}) {
  if (!isOpen || !product) return null;

  // Assuming product.stock follows your schema:
  // [{ colorHex, colorName, sizes: [{ size, quantity }] }]
  const variants = product.stock || [];

  const [selectedColor, setSelectedColor] = useState(
    variants[0]?.colorName || "",
  );
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");

  // Find active variant matching selected color
  const currentVariant = variants.find((v) => v.colorName === selectedColor);

  // Find max stock for currently selected size
  const selectedSizeStock =
    currentVariant?.sizes.find((s) => s.size === selectedSize)?.quantity || 0;

  const handleColorSelect = (colorName) => {
    setSelectedColor(colorName);
    setSelectedSize(""); // Reset size on color change
    setQuantity(1);
    setError("");
  };

  const handleSizeSelect = (size, stock) => {
    if (stock <= 0) return;
    setSelectedSize(size);
    setQuantity(1);
    setError("");
  };

  const handleQuantityChange = (delta) => {
    if (!selectedSize) {
      setError("Please select a size first.");
      return;
    }
    const newQty = quantity + delta;
    if (newQty >= 1 && newQty <= selectedSizeStock) {
      setQuantity(newQty);
    }
  };

  const handleAdd = () => {
    if (!selectedColor) {
      setError("Please select a color.");
      return;
    }
    if (!selectedSize) {
      setError("Please select a size.");
      return;
    }
    if (quantity > selectedSizeStock) {
      setError("Quantity exceeds available stock.");
      return;
    }

    onAddToCart({
      seller: product.seller,
      image: product.image,
      name: product.name,
      productId: product._id,
      colorName: selectedColor,
      colorHex: currentVariant?.colorHex,
      size: selectedSize,
      quantity: quantity,
      totalPrice: product.price * quantity,
    });

    onClose();
  };

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.modal}
        onClick={(e) => e.stopPropagation()} // Prevent close on modal body click
      >
        <button
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Close modal"
        >
          <MdClose />
        </button>

        {/* Header Preview */}
        <div className={styles.productHeader}>
          {product.image && (
            /* Positioned preview box required for next/image fill */
            <div className={styles.productImageBox}>
              <Image
                src={product.image}
                alt={product.name}
                fill
                sizes="64px"
                className={styles.productImage}
              />
            </div>
          )}
          <div className={styles.productDetails}>
            <h3 className={styles.title}>{product.name}</h3>
            <p className={styles.price}>
              ${Number(product.price || 0).toFixed(2)}
            </p>
          </div>
        </div>

        <hr className={styles.divider} />

        <div className={styles.optionsBody}>
          {/* 1. Color Selector */}
          <div className={styles.section}>
            <label className={styles.label}>
              Color: <span>{selectedColor || "Select option"}</span>
            </label>
            <div className={styles.colorRow}>
              {variants.map((v) => {
                const isSelected = selectedColor === v.colorName;
                return (
                  <button
                    key={v.colorName}
                    type="button"
                    onClick={() => handleColorSelect(v.colorName)}
                    className={`${styles.colorChip} ${
                      isSelected ? styles.selectedColor : ""
                    }`}
                  >
                    <span
                      className={styles.colorDot}
                      style={{ backgroundColor: v.colorHex }}
                    />
                    {v.colorName}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Size Selector */}
          <div className={styles.section}>
            <label className={styles.label}>
              Size: <span>{selectedSize || "Select option"}</span>
            </label>
            <div className={styles.sizeRow}>
              {currentVariant?.sizes.map((sObj) => {
                const isSelected = selectedSize === sObj.size;
                const isOutOfStock = sObj.quantity <= 0;

                return (
                  <button
                    key={sObj.size}
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleSizeSelect(sObj.size, sObj.quantity)}
                    className={`${styles.sizeChip} ${
                      isSelected ? styles.selectedSize : ""
                    } ${isOutOfStock ? styles.outOfStock : ""}`}
                  >
                    {sObj.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Quantity Controls */}
          <div className={styles.section}>
            <div className={styles.quantityHeader}>
              <label className={styles.label}>Quantity</label>
              {selectedSize && (
                <span className={styles.stockHint}>
                  {selectedSizeStock > 0
                    ? `${selectedSizeStock} available`
                    : "Out of stock"}
                </span>
              )}
            </div>
            <div className={styles.quantityControls}>
              <button
                type="button"
                className={styles.qtyBtn}
                onClick={() => handleQuantityChange(-1)}
                disabled={quantity <= 1 || !selectedSize}
              >
                <FiMinus />
              </button>
              <span className={styles.qtyValue}>{quantity}</span>
              <button
                type="button"
                className={styles.qtyBtn}
                onClick={() => handleQuantityChange(1)}
                disabled={quantity >= selectedSizeStock || !selectedSize}
              >
                <FiPlus />
              </button>
            </div>
          </div>

          {error && <p className={styles.errorMessage}>{error}</p>}
        </div>

        {/* Footer Actions */}
        <div className={styles.footer}>
          <button
            type="button"
            className={styles.submitBtn}
            onClick={handleAdd}
          >
            <FiShoppingBag /> Add to Cart — $
            {(Number(product.price || 0) * quantity).toFixed(2)}
          </button>
        </div>
      </div>
    </div>
  );
}