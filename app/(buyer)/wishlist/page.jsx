"use client";

import Link from "next/link";
import Image from "next/image";
import styles from "./page.module.css";
import { useContext, useEffect } from "react";
import { AppContext } from "@/store/AppContext";
import { deleteWishlistItem, getWishlist } from "./wishlist.actions";
import SignInRequired from "@/components/SigninRequired";
import Loader from "@/components/Loader";
import { useQuery } from "@tanstack/react-query";
import { addToCart } from "../shop/shop.actions";
import { toast } from "sonner";
import { FaRegHeart } from "react-icons/fa";

export default function WishlistPage() {
  useEffect(() => {
    document.title = "Wishlist | Emporium";
  }, []);

  const { isUserError, userToken, setUserToken } = useContext(AppContext);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["wishlist", userToken],
    queryFn: getWishlist,
  });

  async function handleAddToCart(productId) {
    try {
      toast.promise(addToCart(productId), {
        loading: "Adding to cart...",
        success: (data) => {
          setUserToken((prev) => !prev);
          return data || "Added to cart.";
        },
        error: "Failed to add to cart.",
      });
    } catch (err) {}
  }

  async function handleDeleteWishlistItem(id) {
    try {
      toast.promise(deleteWishlistItem(id), {
        loading: "Removing product...",
        success: () => {
          setUserToken((prev) => !prev);
          return "Product removed.";
        },
        error: "Failed to remove product.",
      });
    } catch (err) {}
  }

  if (isLoading) return <Loader />;
  if (isUserError) return <SignInRequired />;

  return (
    <>
      <div className="container">
        <div className="pageHeader">
          <h1>My wishlist</h1>
          <p>{data.length} saved items</p>
        </div>

        {!data || data.length == 0 ? (
          <div className={styles.emptyCart}>
            <div className={styles.emptyIcon}>
              <FaRegHeart />
            </div>
            <h2>Your wishlist is empty</h2>
            <p>Looks like you haven't added anything to your wishlist yet.</p>
            <Link href="/shop" className="btnPrimary">
              Explore Products
            </Link>
          </div>
        ) : (
          <div className={styles.grid}>
            {data.map((item) => (
              <div className={styles.card} key={item.name}>
                <button
                  onClick={() => handleDeleteWishlistItem(item._id)}
                  type="button"
                  className={styles.remove}
                  aria-label="Remove from wishlist"
                >
                  ✕
                </button>
                <Link
                  target="_blank"
                  href={`/product/${item._id}`}
                  className={`media mediaZoom ${styles.cardMedia}`}
                >
                  {/* fill requires a positioned parent (.cardMedia) with a defined aspect ratio */}
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    sizes="(max-width: 860px) 50vw, 25vw"
                  />
                </Link>
                <h3>{item.name}</h3>
                <div className={styles.metaRow}>
                  <span className={styles.price}>${item.price}</span>
                  <span className={styles.stock}>
                    {item.totalStock > 0 ? "In stock" : "Out of stock"}
                  </span>
                </div>
                <button
                  onClick={() => handleAddToCart(item.product)}
                  type="button"
                  className="btnOutline btnBlock btnSm"
                >
                  Add to cart
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}