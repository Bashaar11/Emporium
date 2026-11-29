"use server";

import { Product, User } from "@/config/database";
import { cookies } from "next/headers";

export const uploadProduct = async (imageUrl, variants, formData) => {
  const { product_name, description, category, status, price } =
    Object.fromEntries(formData);

  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;

  let totalStock = 0;

  await variants.map((item) => {
    item.sizes.map((size) => {
      totalStock += size.quantity;
    });
  });

  const product = {
    name: product_name,
    description: description,
    category: category,
    status: status,
    price: price,
    image: imageUrl,
    totalStock: totalStock,
    stock: variants,
  };

  try {
    if (status == "draft") {
      await User.findByIdAndUpdate(
        userId,
        {
          $push: {
            drafts: {
              seller: userId,
              image: imageUrl || "",
              name: product_name || "",
              description: description || "",
              category: category || "",
              price: price || "",
              stock: variants || [],
              totalStock: totalStock || 0,
              // sizes: sizes || [],
              // colors: colors || [],
              status: status,
            },
          },
        },
        { new: true },
      );
    } else {
      await Product.create({
        seller: userId,
        image: imageUrl,
        name: product_name,
        description: description,
        category: category,
        price: price,
        stock: variants,
        totalStock: totalStock,
        // sizes: sizes,
        // colors: colors,
        status: status,
      });

      await User.findByIdAndUpdate(userId, {
        $push: {
          products: product,
        },
      });
    }
  } catch (error) {
    throw new Error("Failed to upload product.");
  }
};

export const getProducts = async () => {
  try {
    const cookieStore = await cookies();
    const sellerId = cookieStore.get("session")?.value;
    const sellerProducts = await User.findById(sellerId)
      .select("products")
      .lean();

    const products = await JSON.parse(JSON.stringify(sellerProducts.products));

    return products;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const getProductDetails = async (id) => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    const sellerProducts = await User.findById(userId)
      .select("products")
      .lean();
    const products = await JSON.parse(JSON.stringify(sellerProducts.products));

    const specificProduct = products.filter((products) => products._id == id);

    return specificProduct[0];
  } catch (error) {
    throw new Error(error.message);
  }
};
