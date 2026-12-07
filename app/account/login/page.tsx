import type { Metadata } from "next";
import { AuthPage } from "../../commerce/CommercePages";

export const metadata: Metadata = { title: "Sign In", robots: { index: false, follow: true } };
export default function Page() { return <AuthPage mode="login"/>; }
