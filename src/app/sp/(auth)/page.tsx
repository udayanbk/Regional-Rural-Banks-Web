import Image from "next/image";
import SPLoginForm from "@/components/auth/SPLoginForm";
import LoginShowcase from "@/components/auth/LoginShowcase";

export default function SPLoginPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-[25%_75%]">
      {/* Left: Login */}
      <section className="flex flex-col min-h-screen items-center justify-center bg-card px-6 py-10">
        <div className="relative h-48 w-48 shrink-0 mb-8">
          <Image
            src="/images/rrb_bank.jpg"
            alt="Regional Rural Banks Logo"
            fill
            priority
            sizes="84px"
            className="object-contain"
          />
        </div>
        <div className="w-full max-w-sm">
          <SPLoginForm />
        </div>
      </section>

      {/* Right: Promotional carousel */}
      <section className="relative hidden min-h-screen overflow-hidden lg:block">
        <LoginShowcase />
      </section>
    </main>
  );
}
