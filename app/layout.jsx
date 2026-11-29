import "sonner/dist/styles.css";
import "./globals.css";
import Providers from "./Providers";

export const metadata = {
  // title: "Emporium — Modern Essentials",
  description: "Timeless clothing and accessories, designed to last.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
