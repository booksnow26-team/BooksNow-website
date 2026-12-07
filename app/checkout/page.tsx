import type { Metadata } from "next";
import { CheckoutPage } from "../commerce/CommercePages";

export const metadata: Metadata = { title: "Checkout", robots: { index: false, follow: true } };
export default function Page() { return <CheckoutPage/>; }
