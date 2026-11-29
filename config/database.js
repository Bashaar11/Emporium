import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;
mongoose.set("debug", true);

if (mongoose.connection.readyState === 0) {
  await mongoose.connect(MONGODB_URI);
}

const cartSchema = mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  image: { type: String, required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1 },
  size: { type: String, required: true },
  colorName: { type: String, required: true },
  colorHex: { type: String, required: true },
  totalPrice: { type: Number, required: true },
  seller: {
    type: mongoose.Schema.ObjectId,
    ref: "User",
    required: true,
  },
});

const wishlistSchema = mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
});

const sellerOrderSchema = new mongoose.Schema({
  customer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  colorName: { type: String, required: true },
  colorHex: { type: String, required: true },
  productName: { type: String, required: true },
  productImage: { type: String, required: true },
  category: {
    type: String,
    required: true,
    enum: ["General", "Menswear", "Womenswear", "Footwear"],
    default: "General",
  },
  customerFirstName: { type: String, required: true },
  customerLastName: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  totalPrice: { type: Number, required: true },
  status: {
    type: String,
    enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
    default: "Pending",
  },
  shippingAddress: {
    recepientFirstName: { type: String, required: true },
    recepientLastName: { type: String, required: true },
    city: { type: String, required: true },
    street: { type: String, required: true },
    zip: { type: Number, required: true },
  },
  size: {
    type: String,
    enum: ["XS", "S", "M", "L", "XL"],
    required: true,
  },
  date: { type: Date, default: Date.now },
});

const orderHistorySchema = mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Product",
    required: true,
  },
  totalPrice: { type: Number, required: true },
  date: { type: Date, required: true },
  image: { type: String, required: true },
  name: { type: String, required: true },
  colorName: { type: String, required: true },
  colorHex: { type: String, required: true },
  quantity: { type: Number, required: true, default: 1, min: 1 },
  status: {
    type: String,
    required: true,
    default: "Pending",
    enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
  },
  size: {
    type: String,
    enum: ["XS", "S", "M", "L", "XL"],
    required: true,
  },
  shippingAddress: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    zip: { type: Number },
  },
});

const productSchema = mongoose.Schema(
  {
    name: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ["Menswear", "Womenswear", "Accessories", "Footwear"],
      required: true,
    },
    price: { type: Number, required: true },
    stock: [
      {
        colorHex: { type: String, trim: true },
        colorName: { type: String, required: true },
        sizes: [
          {
            size: {
              type: String,
              required: true,
              enum: ["XS", "S", "M", "L", "XL"],
            },
            quantity: { type: Number, required: true, min: 0, default: 0 },
          },
        ],
        // totalQuantity: { type: Number, min: 0 },
      },
    ],
    totalStock: { type: Number, required: true, min: 0 },
    image: { type: String, required: true },
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    status: {
      type: String,
      enum: ["active", "draft", "sold"],
      default: "active",
    },
    reviews: [
      {
        userName: { type: String, required: true },
        userProfilePic: { type: String, required: true },
        rating: { type: Number, required: true },
        review: { type: String },
      },
    ],
    popularity: { type: Number, default: 1 },
  },
  { timestamps: true },
);

const userSchema = mongoose.Schema(
  {
    profilePic: { type: String },
    firstName: { type: String, required: true },
    lastName: { type: String, required: false },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["seller", "buyer"], default: "buyer" },
    cart: [cartSchema],
    wishlist: [wishlistSchema],
    orderHistory: [orderHistorySchema],
    userProfile: { type: String },
    addresses: [
      {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        street: { type: String, required: true },
        city: { type: String, required: true },
        zip: { type: Number },
      },
    ],
    // Seller
    orders: [sellerOrderSchema],
    storeBanner: { type: String },
    storeName: { type: String },
    phone: { type: String },
    storeEmail: { type: String },
    bio: { type: String },
    primaryCategory: { type: String },
    payoutMethod: { type: String },
    drafts: [productSchema],
    products: [productSchema],
  },
  { timestamps: true },
);

if (process.env.NODE_ENV === "development") {
  delete mongoose.models.User;
  delete mongoose.models.Product;
}

export const User = mongoose.models.User || mongoose.model("User", userSchema);
export const Product =
  mongoose.model.Product || mongoose.model("Product", productSchema);
