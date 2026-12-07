import type { Metadata } from "next";
import PolicyPage from "../commerce/PolicyPage";
export const metadata: Metadata = { title: "Terms & Conditions", robots: { index: false, follow: true } };
export default function Page() { return <PolicyPage kind="terms"/>; }
