"use server";

import { Product, User } from "@/config/database";
import { cookies } from "next/headers";

export const purchaseProduct = async (formData) => {
  try {
    const {
      checkoutItems,
      subTotal,
      shippingCost,
      total,
      updatedSelectedAddress,
      updatedAddresses,
    } = formData;

    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    const userCart = await User.findById(userId).select("cart").lean();
    const { cart } = await JSON.parse(JSON.stringify(userCart));

    const {
      firstName,
      lastName,
      street,
      city,
      zip,
      firstName: recepientFirstName,
      lastName: recepientLastName,
    } = updatedSelectedAddress;

    if (!firstName || firstName == "") {
      throw new Error("First name is missing");
    }

    if (!lastName || lastName == "") {
      throw new Error("Last name is missing");
    }

    if (!street || street == "") {
      throw new Error("Street is missing");
    }

    if (!city || city == "") {
      throw new Error("City name is missing");
    }

    let orderHistory = [];

    const currentDate = new Date();

    checkoutItems.map(async (item) => {
      const historyItem = {
        product: item.product,
        image: item.image,
        name: item.name,
        colorName: item.colorName,
        colorHex: item.colorHex,
        totalPrice: item.totalPrice,
        size: item.size,
        quantity: item.quantity,
        shippingAddress: updatedSelectedAddress,
        date: currentDate,
      };

      orderHistory.push(historyItem);
    });

    await Promise.all([
      ...checkoutItems.map(async (item) => {
        const existingItemInCart = cart.find(
          (cartItem) => cartItem.product == item.product,
        );

        if (existingItemInCart) {
          await User.findByIdAndUpdate(userId, {
            $pull: {
              cart: {
                product: existingItemInCart.product,
              },
            },
          });
        }

        const activeProduct = await Product.findById(item.product).lean();
        const currentProduct = await JSON.parse(JSON.stringify(activeProduct));
        const remainingStock =
          (await currentProduct.totalStock) - item.quantity;

        await Product.updateOne(
          {
            _id: item.product,
          },
          {
            $set: {
              status: remainingStock <= 0 ? "sold" : "active",
            },
            $inc: {
              totalStock: -item.quantity,
              "stock.$[colorElem].sizes.$[sizeElem].quantity": -item.quantity,
            },
          },
          {
            arrayFilters: [
              { "colorElem.colorName": item.colorName },
              { "sizeElem.size": item.size },
            ],
          },
        );

        // seller orders
        const userFullName = await User.findById(userId)
          .select("firstName lastName")
          .lean();
        const { firstName, lastName } = await JSON.parse(
          JSON.stringify(userFullName),
        );

        const sellerOrder = {
          customerFirstName: firstName,
          customerLastName: lastName,
          product: item.product,
          productImage: item.image,
          productName: item.name,
          colorName: item.colorName,
          colorHex: item.colorHex,
          totalPrice: item.totalPrice,
          size: item.size,
          quantity: item.quantity,
          customer: userId,
          shippingAddress: {
            recepientFirstName: recepientFirstName,
            recepientLastName: recepientLastName,
            city: city,
            street: street,
            zip: zip,
          },
          date: currentDate,
        };

        await User.findByIdAndUpdate(item.seller, {
          $push: {
            orders: sellerOrder,
          },
        });
      }),

      ...cart.map(async (item) => {
        // 1. Fetch plain product object
        const product = await Product.findById(item.product).lean();

        // If product no longer exists in DB, pull it from cart
        if (!product) {
          await User.findByIdAndUpdate(userId, {
            $pull: { cart: { _id: item._id } },
          });
        }

        // 2. Locate the matching color variant
        const colorVariant = product.stock?.find(
          (s) => s.colorName === item.colorName,
        );

        // 3. Locate the specific size quantity
        const sizeObj = colorVariant?.sizes?.find((s) => s.size === item.size);
        const remainingSizeStock = sizeObj ? sizeObj.quantity : 0;

        // 4. Case A: Out of stock -> Remove item from cart
        // if (remainingSizeStock <= 0) {
        //   await User.findByIdAndUpdate(userId, {
        //     $pull: { cart: { _id: item._id } },
        //   });
        // }

        // 5. Case B: Cart quantity exceeds stock -> Adjust quantity to remaining stock
        if (item.quantity > remainingSizeStock) {
          await User.updateOne(
            { _id: userId, "cart._id": item._id },
            {
              $set: {
                "cart.$.quantity": remainingSizeStock,
                "cart.$.totalPrice": product.price * remainingSizeStock,
              },
            },
          );
        }
      }),

      await User.findByIdAndUpdate(userId, {
        $set: {
          addresses: updatedAddresses,
        },

        $push: {
          orderHistory: { $each: orderHistory },
        },
      }),
    ]);
  } catch (error) {
    throw new Error(error.message);
  }
};

export const getUserAddresses = async () => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    const userAddresses = await User.findById(userId)
      .select("addresses")
      .lean();
    const addresses = await JSON.parse(JSON.stringify(userAddresses.addresses));
    return addresses;
  } catch (error) {
    throw new Error(error.message);
  }
};

export const deleteAddress = async (addrId) => {
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get("session")?.value;

    await User.findByIdAndUpdate(userId, {
      $pull: {
        addresses: { _id: addrId },
      },
    });
  } catch (error) {}
};
