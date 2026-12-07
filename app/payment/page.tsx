import type { Metadata } from "next";
import { PaymentPage } from "../commerce/CommercePages";

export const metadata: Metadata = { title: "Payment", robots: { index: false, follow: true } };
export default function Page() { return <PaymentPage/>; }
