"use server";

import { User } from "@/config/database";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const getUser = async () => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;
    const user = await User.findById(userId).select("-password").lean();
    if (!user) {
      redirect("/login");
    }
    const userToSend = {
      _id: user._id.toString(),
      profilePic: user.profilePic,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      cartLength: user.cart.length,
      orderHistory: user.orderHistory.slice(0,3),
      // seller
      storeBanner: user.storeBanner,
      orders: user.orders,
      products: user.products,
      phone: user.phone,
      storeName: user.storeName,
      storeEmail: user.storeEmail,
      bio: user.bio,
      primaryCategory: user.primaryCategory,
      payoutMethod: user.payoutMethod,
    };
    return JSON.parse(JSON.stringify(userToSend));
  } catch (error) {
    throw new Error(error.message);
  }
};
