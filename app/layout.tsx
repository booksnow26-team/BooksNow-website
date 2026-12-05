import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BooksNow — Books for every next step",
  description:
    "Find your next read at BooksNow. Shop MPPSC and competitive exam books, school books, novels, book sets and stationery.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
