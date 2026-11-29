"use server";

import { Product, User } from "@/config/database";
import { cookies } from "next/headers";

export const getCart = async () => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;
    const userCart = await User.findById(userId).select("cart").lean();
    let cart = [];

    await Promise.all(
      userCart.cart.map(async (item) => {
        const currentProduct = await Product.findById(item.product).lean();
        const remainingStock = await currentProduct.stock.find((color) => color.colorName == item.colorName)

        if (currentProduct.totalStock <= 0) {
          cart = [...cart, { ...item, status: "out of stock" }];
        } else if (remainingStock <= 0) {
          cart = [...cart, { ...item, status: "out of stock in this color" }];
        } else {
          cart = [...cart, { ...item, status: "active" }];
        }

      }),
    );

    return JSON.parse(JSON.stringify(cart));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const deleteWishlistItem = async (id) => {
  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;

  try {
    await User.findByIdAndUpdate(userId, {
      $pull: {
        wishlist: { product: id },
      },
    });
  } catch (error) {
    throw new Error("Failed to remove product.");
  }
};

export const deleteCartItem = async (id) => {
  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;

  try {
    await User.findByIdAndUpdate(userId, {
      $pull: {
        cart: { product: id },
      },
    });
  } catch (error) {
    throw new Error("Failed to remove product.");
  }
};
