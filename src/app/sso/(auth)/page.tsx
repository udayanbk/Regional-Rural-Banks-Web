import LoginShowcase from "@/components/auth/LoginShowcase";
import SSOLoginForm from "@/components/auth/SSOLoginForm";
import { appUrl } from "@/lib/app-url";
import { ExternalLink } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
// Import your existing SSO login component here.

export default function SSOLoginPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-[25%_75%]">
      <section className="flex flex-col min-h-screen items-center justify-center bg-card px-6 py-10">
        <div className="relative h-48 w-48 shrink-0 mb-8">
          <Image
            src={appUrl("/images/rrb_bank.jpg")}
            alt="Regional Rural Banks Logo"
            priority
            width={84}
            height={84}
            className="h-auto w-[84px] object-contain"
          />
        </div>
        <div className="w-full max-w-sm">
          <SSOLoginForm />
        </div>
        <div className="mt-8">
        <Link
          href="/sp/register"
          className="flex w-full justify-center rounded-lg bg-gray-600 px-4 py-3 font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Register on this Portal
        </Link>
      </div>
        <Link
          href="/sp"
          className="mt-8 inline-flex items-center gap-2 text-2xl text-muted transition hover:text-primary"
        >
          <ExternalLink size={24} />
          SP Portal
        </Link>
      </section>

      <section className="relative hidden min-h-screen overflow-hidden lg:block">
        <LoginShowcase />
      </section>
    </main>
  );
}