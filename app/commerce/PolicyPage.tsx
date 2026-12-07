import Image from "next/image";
import Link from "next/link";
import SiteFooter from "../components/SiteFooter";
import DeliveryStrip from "../components/DeliveryStrip";

const policies = {
  shipping: {
    title: "Shipping policy",
    message: "Shipping eligibility, charges and delivery timelines have not been configured on this catalog. Online checkout is not enabled yet. Contact BOOKSNOW for current delivery information before purchasing.",
  },
  returns: {
    title: "Returns & refunds",
    message: "Return and refund terms have not been published here. Please contact BOOKSNOW for the current terms before purchasing.",
  },
  privacy: {
    title: "Privacy information",
    message: "This front-end preview stores only product IDs and quantities for the bag and saved items in your browser's local storage. Account, checkout and payment forms do not send or save the values entered. Review the deployed site's hosting, analytics and any future service integrations before publishing a complete privacy policy.",
  },
  terms: {
    title: "Terms & conditions",
    message: "Purchase terms have not been published. This catalog preview does not process orders or payments. Contact BOOKSNOW for current purchasing information.",
  },
  cancellation: {
    title: "Cancellation policy",
    message: "Cancellation terms have not been published on this catalog. Contact BOOKSNOW for current information about any order placed through another channel.",
  },
} as const;

export type PolicyKind = keyof typeof policies;

export default function PolicyPage({ kind }: { kind: PolicyKind }) {
  const policy = policies[kind];
  return <main className="customer-page"><div className="announcement"><span>Sign up and get 5% off your first order.</span><Link href="/account/register">Sign up now</Link></div><header className="customer-header"><Link href="/" className="brand" aria-label="BOOKSNOW home"><Image src="/images/booksnow-horizontal.png" alt="BOOKSNOW" width={2000} height={280} priority/></Link><nav><Link href="/collections">Shop</Link><Link href="/collections/competitive-exam-books">Exams</Link><Link href="/collections/novel">Novels</Link><Link href="/contact">Contact</Link></nav></header><DeliveryStrip/><div className="customer-page-inner"><p className="eyebrow">BOOKSNOW INFORMATION</p><h1>{policy.title}</h1><section className="customer-card customer-empty"><p>{policy.message}</p><Link className="button-dark" href="/contact">Contact BOOKSNOW <span>→</span></Link></section></div><SiteFooter/></main>;
}
