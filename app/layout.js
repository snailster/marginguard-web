import "./globals.css";

export const metadata = {
  title: "MarginGuard - Field Change Orders",
  description: "On-site change order capture, pricing, and client sign-off",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}