import "../../globals.css";


export const metadata = {
  // title: {
  //   default: "Buyer Panel",
  //   template: "%s | Emporium Seller",
  // },
  description: "Emporium store administration and operations portal.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminLayout({ children }) {
  return (
    <>
      {children}
    </>
  );
}
