"use server";

import { Product } from "@/config/database";

function formatCardProduct(p) {
  const createdAtMs = p.createdAt ? new Date(p.createdAt).getTime() : 0;
  const isRecent = Date.now() - createdAtMs < 14 * 24 * 60 * 60 * 1000;

  return {
    _id: p._id?.toString(),
    name: p.name,
    price: Number(p.price) || 0,
    image: p.image || "https://picsum.photos/seed/em-item/600/800",
    tag: isRecent ? "New" : null,
  };
}

export async function getHomeStoreData() {
  try {
    const products = await Product.find({ status: "active" }).lean();

    const trending = [...products]
      .sort((a, b) => (Number(b.popularity) || 0) - (Number(a.popularity) || 0))
      .slice(0, 4)
      .map(formatCardProduct);

    const newArrivals = [...products]
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime()
      )
      .slice(0, 4)
      .map(formatCardProduct);

    return JSON.parse(JSON.stringify({ trending, newArrivals }));
  } catch (error) {
    throw new Error(error.message);
  }
}