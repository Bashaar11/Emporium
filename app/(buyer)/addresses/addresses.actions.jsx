"use server";

import { User } from "@/config/database";
import { cookies } from "next/headers";

export const deleteAddress = async (addrId) => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    await User.findByIdAndUpdate(userId, {
      $pull: {
        addresses: { _id: addrId },
      },
    });
  } catch (error) {

    throw new Error(error.message);
  }
};

export const addAddress = async (formData) => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    const {firstName, lastName, street, city, zip} = Object.fromEntries(formData)

    await User.findByIdAndUpdate(userId, {
      $push: {
        addresses: {
            firstName: firstName,
            lastName: lastName,
            street: street,
            city: city,
            zip: zip,
        }
      },
    });
  } catch (error) {

    throw new Error(error.message);
  }
};
