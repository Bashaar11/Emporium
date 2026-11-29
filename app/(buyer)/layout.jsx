import Navbar from "@/components/Navbar";
import "../globals.css";
import Footer from "@/components/Footer";


export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://emporium.store"),
  // title: {
  //   default: "Emporium — Considered Clothing for Everyday Wear",
  //   template: "%s | Emporium",
  // },
  description:
    "Considered clothing for everyday wear, made to outlast the season. Explore timeless essentials, refined silhouettes, and durable staples at Emporium.",
  keywords: [
    "Emporium",
    "everyday clothing",
    "minimalist fashion",
    "timeless wardrobe",
    "online clothing store",
  ],
  openGraph: {
    type: "website",
    siteName: "Emporium",
    title: "Emporium — Considered Clothing for Everyday Wear",
    description:
      "Considered clothing for everyday wear, made to outlast the season.",
    images: [
      {
        url: "/favicon.png",
        width: 512,
        height: 512,
        alt: "Emporium Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Emporium — Considered Clothing for Everyday Wear",
    description:
      "Considered clothing for everyday wear, made to outlast the season.",
    images: ["/favicon.png"],
  },
};

export default function BuyerLayout({ children }) {
  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
