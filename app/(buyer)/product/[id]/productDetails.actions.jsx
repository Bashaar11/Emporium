"use server";

import { Product, User } from "@/config/database";

export const getProductById = async (id) => {
  try {
    const product = await Product.findById(id).lean();
    const seller = await User.findById(product.seller).lean();
    return {
      seller: JSON.parse(JSON.stringify(seller)),
      product: JSON.parse(JSON.stringify(product)),
    };
  } catch (error) {
    throw new Error(error.message);
  }
};

export const increasePopularity = async (id) => {
  try {
    await Product.findByIdAndUpdate(id, {
      $inc: { popularity: 3 },
    });
  } catch (error) {
    throw new Error(error.message);
  }
};
