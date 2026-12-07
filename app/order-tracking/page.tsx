import type { Metadata } from "next";
import { OrderTrackingPage } from "../commerce/CommercePages";

export const metadata: Metadata = { title: "Track an Order", robots: { index: false, follow: true } };
export default function Page() { return <OrderTrackingPage/>; }
