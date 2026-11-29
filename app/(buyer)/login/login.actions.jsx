"use server";
import { User } from "@/config/database";
import { cookies } from "next/headers";

export const loginAction = async (formData) => {
  try {
    const { email, password, remember_me } = Object.fromEntries(formData);

    const existingUserAccount = await User.findOne({ email: email });

    if (existingUserAccount == null) {
      throw new Error("Account not found");
    }

    if (existingUserAccount && existingUserAccount.password != password) {
      throw new Error("Password is incorrect");
    }

    const cookieStore = await cookies();
    cookieStore.set("session", existingUserAccount._id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: remember_me == "on" ? 60 * 60 * 24 * 30 : 60 * 60 * 24 * 7,
    });

    return { message: "Signed in successfully" };

    // FOR LOGOUT
    // cookieStore.delete("session");
    // redirect("/login");
  } catch (error) {
    throw new Error(
      error.message == "Account not found" ||
        error.message == "Password is incorrect"
        ? error.message
        : "Failed to sign in.",
    );
  }
};
