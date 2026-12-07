import type { Metadata } from "next";
import { CartPage } from "../commerce/CommercePages";

export const metadata: Metadata = { title: "Shopping Bag", robots: { index: false, follow: true } };
export default function Page() { return <CartPage/>; }
