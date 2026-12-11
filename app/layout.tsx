import "./globals.css";

export const metadata = {
  title: "InvoiceGuard",
  description: "AI-powered invoice verification",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}