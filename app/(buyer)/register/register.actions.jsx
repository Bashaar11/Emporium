"use server";
import { User } from "@/config/database";
import { cookies } from "next/headers";
// import { redirect } from "next/navigation";

export const registerAction = async (formData) => {
  const { first_name, last_name, email, password, confirm_password } =
    Object.fromEntries(formData);

  if (password != confirm_password) {
    throw new Error("Passwords do not match.");
  }

  try {
    const newUser = await User.create({
      firstName: first_name,
      lastName: last_name || "",
      email: email,
      password: password,
    });

    const cookieStore = await cookies();
    cookieStore.set("session", newUser._id.toString(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return { message: "Account created successfully" };
  } catch (error) {
    if (error.code == 11000) {
      throw new Error("An account with this email already exists");
    }
    if (error.message == "Passwords do not match.") {
      throw new Error("Passwords do not match.");
    }
    throw new Error("Failed to create account.");
  }
};
