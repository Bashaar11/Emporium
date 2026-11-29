"use server";

import { User } from "@/config/database";
import { cookies } from "next/headers";

export const getOrders = async () => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    const userOrders = await User.findById(userId).select("orders").lean();
    const orders = await JSON.parse(JSON.stringify(userOrders.orders));

    return orders;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const getOrderDetails = async (id) => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    const userOrders = await User.findById(userId).select("orders").lean();
    const orders = await JSON.parse(JSON.stringify(userOrders.orders));

    const specificOrder = orders.filter((order) => order._id == id);

    return specificOrder[0];
  } catch (error) {
    throw new Error(error.message);
  }
};

export const changeOrderStatus = async (id, status, customerId, product) => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    await User.updateOne(
      { _id: userId },
      {
        $set: {
          "orders.$[elem].status": status,
        },
      },
      {
        arrayFilters: [{ "elem._id": id }],
      },
    );

    await User.updateOne(
      { _id: customerId },
      {
        $set: {
          "orderHistory.$[elem].status": status,
        },
      },
      {
        arrayFilters: [
          {
            "elem.name": product.productName,
            "elem.colorName": product.colorName,
            "elem.colorHex": product.colorHex,
            "elem.quantity": product.quantity,
            "elem.size": product.size,
          },
        ],
      },
    );
  } catch (error) {
    throw new Error(error.message);
  }
};
