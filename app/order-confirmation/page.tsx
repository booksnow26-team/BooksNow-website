import type { Metadata } from "next";
import { OrderConfirmationPage } from "../commerce/CommercePages";

export const metadata: Metadata = { title: "Order Status", robots: { index: false, follow: true } };
export default function Page() { return <OrderConfirmationPage/>; }
