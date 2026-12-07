import Image from "next/image";
import SPRegisterForm from "@/components/auth/SPRegisterForm";
import { appUrl } from "@/lib/app-url";

export default function SPRegisterPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="relative h-28 w-28">
            <Image
              src={appUrl("/images/rrb_bank.jpg")}
              alt="Regional Rural Banks Logo"
              priority
              width={112}
              height={112}
              className="h-auto w-[112px] object-contain"
            />
          </div>

          <p className="text-center text-sm text-muted">
            Regional Rural Banks — SP Portal
          </p>
        </div>

        <SPRegisterForm />
      </div>
    </main>
  );
}