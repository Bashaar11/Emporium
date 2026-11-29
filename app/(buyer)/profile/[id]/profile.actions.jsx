"use server";

import { User } from "@/config/database";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const getUserById = async (id) => {
  const user = await User.findById(id).select("-password").lean();
  if (!user) {
    redirect("/login");
  }
  const userToSend = {
    _id: user._id.toString(),
    profilePic: user.profilePic,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    password: user.password,
    role: user.role,
    createdAt: user.createdAt,
    // seller
    storeBanner: user.storeBanner,
    phone: user.phone,
    storeName: user.storeName,
    storeEmail: user.storeEmail,
    bio: user.bio,
    primaryCategory: user.primaryCategory,
    payoutMethod: user.payoutMethod,
    products: user.products,
  };
  return JSON.parse(JSON.stringify(userToSend));
};

export const changeRole = async (formData) => {
  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;

  const {
    store_name,
    store_email,
    phone,
    bio,
    primary_category,
    payout_method,
  } = Object.fromEntries(formData);
  try {
    await User.findByIdAndUpdate(userId, {
      role: "seller",
      storeName: store_name,
      phone: phone,
      storeEmail: store_email,
      bio: bio,
      primaryCategory: primary_category,
      payoutMethod: payout_method,
    });
    revalidatePath("/profile");
  } catch (error) {
    throw new Error("Failed to create seller account.");
  }
};

export const logout = async () => {
  const cookieStore = await cookies();
  cookieStore.delete("session");
  redirect("/login");
};

export const changePassword = async (formData) => {
  try {
    const { old_password, new_password, confirm_password } =
      Object.fromEntries(formData);

    const cookieStore = await cookies();

    const userId = cookieStore.get("session")?.value;
    const userPassword = await User.findById(userId).select("password").lean();

    if (userPassword.password == new_password) {
      throw new Error("Choose a different password.");
    }

    if (userPassword.password != old_password) {
      throw new Error("Password is incorrect.");
    }

    if (new_password != confirm_password) {
      throw new Error("Passwords do not match.");
    }

    await User.findByIdAndUpdate(userId, { password: new_password });

    // return { success: true, message: "Password updated" };
  } catch (error) {
    throw new Error(
      [
        "Choose a different password.",
        "Password is incorrect.",
        "Passwords do not match.",
      ].includes(error.message)
        ? error.message
        : "Failed to update password.",
    );
    // return { success: false, message: error.message || "Failed to update password." };
  }
};

export const editProfile = async (profileImgUrl, bannerImgUrl, formData, httpUserId) => {
  try {
    const {
      first_name,
      last_name,
      store_name,
      bio,
      store_email,
      phone,
      primary_category,
      payout_method,
    } = Object.fromEntries(formData);

    const cookieStore = await cookies();

    const userId = cookieStore.get("session")?.value;
    const user = await User.findById(userId).select("-password").lean();

    const isProfileImage = profileImgUrl != "";
    const isBannerImage = bannerImgUrl != "";

    await User.findByIdAndUpdate(userId, {
      profilePic: isProfileImage ? profileImgUrl : user.profilePic,
      firstName: first_name,
      lastName: last_name,
      storeBanner: isBannerImage ? bannerImgUrl : user.storeBanner,
      storeName: store_name,
      storeEmail: store_email,
      phone: phone,
      bio: bio,
      primaryCategory: primary_category,
      payoutMethod: payout_method,
    });

    revalidatePath(`/profile/${httpUserId}`);

    // return { success: true, message: "Password updated" };
  } catch (error) {
    throw new Error("Failed to update account.");
    // return { success: false, message: error.message || "Failed to update password." };
  }
};
