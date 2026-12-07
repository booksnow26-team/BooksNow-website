import type { Metadata } from "next";
import { AccountPage } from "../commerce/CommercePages";

export const metadata: Metadata = { title: "Your Account", robots: { index: false, follow: true } };
export default function Page() { return <AccountPage/>; }
