"use server";

import { Product, User } from "@/config/database";
import { cookies } from "next/headers";

export const getProducts = async () => {
  try {
    const products = await Product.find().lean();
    return JSON.parse(JSON.stringify(products));
  } catch (error) {
    throw new Error(error.message);
  }
};

export const addToCart = async (cartItem) => {
  try {
    const {
      productId,
      image,
      seller,
      name,
      colorName,
      colorHex,
      quantity,
      totalPrice,
      size,
    } = cartItem;
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    const user = await User.findById(userId).lean();
    const { cart } = await JSON.parse(JSON.stringify(user));
    let isExistingItem = false;
    cart.map((item) => {
      if (item.product.toString() == productId.toString()) {
        isExistingItem = true;
      }
    });

    if (!isExistingItem) {
      await User.findByIdAndUpdate(userId, {
        $push: {
          cart: {
            seller,
            image,
            name,
            product: productId,
            colorName,
            colorHex,
            quantity,
            totalPrice,
            size,
          },
        },
      });

      await Product.findByIdAndUpdate(productId, {
        $inc: { popularity: 2 },
      });
    } else {
      await User.updateOne(
        {
          _id: userId,
          "cart.product": productId,
          "cart.colorName": colorName,
          "cart.size": size,
        },
        {
          $set: {
            "cart.$": {
              seller,
              image,
              name,
              product: productId,
              colorName,
              colorHex,
              quantity,
              totalPrice,
              size,
            },
          },
        },
      );
    }
  } catch (error) {
    throw new Error(error.message);
  }
};

export const addToWishlist = async (productId) => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    const user = await User.findById(userId).lean();
    const { wishlist } = await JSON.parse(JSON.stringify(user));
    let isExistingItem = false;
    wishlist.map((item) => {
      if (item.product.toString() == productId.toString()) {
        isExistingItem = true;
      }
    });

    if (!isExistingItem) {
      await User.findByIdAndUpdate(userId, {
        $push: {
          wishlist: {
            product: productId,
          },
        },
      });

      await Product.findByIdAndUpdate(productId, {
        $inc: { popularity: 2 },
      });
    } else {
      return "Product already exists in wishlist.";
    }
  } catch (error) {
    throw new Error(error.message);
  }
};
