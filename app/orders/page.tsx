import type { Metadata } from "next";
import { OrdersPage } from "../commerce/CommercePages";

export const metadata: Metadata = { title: "Order History", robots: { index: false, follow: true } };
export default function Page() { return <OrdersPage/>; }
