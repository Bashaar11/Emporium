"use server";

import { Product, User } from "@/config/database";
import { cookies } from "next/headers";

export const getDrafts = async () => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;
    const userDrafts = await User.findById(userId).select("drafts").lean();
    const drafts = await JSON.parse(JSON.stringify(userDrafts.drafts));

    const updatedDrafts = await drafts.map((draft) => {
      let missing = [];
      if (draft.name == "") missing.push("name");
      if (draft.description == "") missing.push("description");
      if (draft.category == "") missing.push("category");
      if (draft.price == "") missing.push("price");
      if (draft.stock.length < 1) missing.push("stock");
      // if (draft.sizes == "") missing.push("sizes");
      // if (draft.colors == "") missing.push("colors");
      if (draft.image == "") missing.push("image");

      return {
        ...draft,
        missing: missing,
      };
    });

    return updatedDrafts;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const deleteDraft = async (id) => {
  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;

  try {
    await User.findByIdAndUpdate(
      userId,
      {
        $pull: {
          drafts: { _id: id },
        },
      },
      { new: true },
    );
  } catch (error) {
    throw new Error("Failed to delete draft.");
  }
};

export const uploadProductFromDrafts = async (formData) => {
  const {
    _id,
    name,
    description,
    category,
    status,
    price,
    stock,
    image,
    sizes,
    colors,
  } = formData;

  const cookieStore = await cookies();
  const userId = cookieStore.get("session")?.value;

  try {
    await Product.create({
      seller: userId,
      image: image,
      name: name,
      description: description,
      category: category,
      price: price,
      stock: stock,
      sizes: sizes,
      colors: colors,
      status: status,
    });
    await User.findByIdAndUpdate(userId, {
      $pull: {
        drafts: { _id: _id },
      },
      $push: {
        products: {
          seller: userId,
          image: image,
          name: name,
          description: description,
          category: category,
          price: price,
          stock: stock,
          sizes: sizes,
          colors: colors,
          status: status,
        },
      },
    });
  } catch (error) {
    throw new Error("Failed to upload product.");
  }
};
