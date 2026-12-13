import Image from "next/image";
import SPRegisterForm from "@/components/auth/SPRegisterForm";
import { appUrl } from "@/lib/app-url";

export default function SPRegisterPage() {
  return (
    <main className="min-h-screen bg-background px-4 py-5 sm:px-6">
      <div className="mx-auto max-w-4xl">
        <SPRegisterForm />
      </div>
    </main>
  );
}
