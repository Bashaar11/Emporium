"use server";

import { Product, User } from "@/config/database";
import { cookies } from "next/headers";

export const getOrderHistory = async () => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    const userOrderHistory = await User.findById(userId)
      .select("orderHistory")
      .lean();
    const orderHistory = await JSON.parse(
      JSON.stringify(userOrderHistory.orderHistory),
    );

    return orderHistory;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const addReview = async (productId, stars, desc) => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;
    const user = await User.findById(userId)
      .select("firstName lastName profilePic")
      .lean();
    const userFullName = `${user.firstName} ${user.lastName}`;

    const review = {
      userName: userFullName,
      userProfilePic: user.profilePic,
      rating: stars,
      review: desc,
    };

    console.log("review:", review);

    await Product.findOneAndUpdate(
      { _id: productId },
      {
        $push: {
          reviews: review,
        },
      },
    );
  } catch (error) {
    throw new Error(error.message);
  }
};
