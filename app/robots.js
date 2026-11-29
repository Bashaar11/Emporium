export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/shop", "/product"],
      disallow: [
        "/admin",
        "/cart",
        "/checkout",
        "/login",
        "/register",
        "/profile",
        "/orders",
        "/addresses",
        "/wishlist",
      ],
    },
  };
}