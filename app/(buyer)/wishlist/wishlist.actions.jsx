"use server";

import { Product, User } from "@/config/database";
import { cookies } from "next/headers";

export const getWishlist = async () => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;
    const userWishlist = await User.findById(userId).select("wishlist").lean();
    const wishlistIds = await JSON.parse(JSON.stringify(userWishlist.wishlist));

    const wishlist = Promise.all(
      wishlistIds.map(async (item) => {
        const productId = item.product;
        const product = await Product.findById(productId).lean();
        return JSON.parse(JSON.stringify(product));
      }),
    );
    return wishlist;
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

export const uploadProductFromDrafts = async (formData) => {
  const {
    _id,
    name,
    description,
    category,
    status,
    price,
    stock,
    image,
    sizes,
    colors,
  } = formData;

  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;

  try {
    await Product.create({
      seller: userId,
      image: image,
      name: name,
      description: description,
      category: category,
      price: price,
      stock: stock,
      sizes: sizes,
      colors: colors,
      status: status,
    });
    await User.findByIdAndUpdate(userId, {
      $pull: {
        drafts: { _id: _id },
      },
      $push: {
        products: {
          seller: userId,
          image: image,
          name: name,
          description: description,
          category: category,
          price: price,
          stock: stock,
          sizes: sizes,
          colors: colors,
          status: status,
        },
      },
    });
  } catch (error) {
    throw new Error("Failed to upload product.");
  }
};
