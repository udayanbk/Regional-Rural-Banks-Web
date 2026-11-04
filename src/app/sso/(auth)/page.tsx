import LoginShowcase from "@/components/auth/LoginShowcase";
// Import your existing SSO login component here.

export default function SSOLoginPage() {
  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-[25%_75%]">
      <section className="flex min-h-screen items-center justify-center bg-card px-6 py-10">
        <div className="w-full max-w-sm">
          {/* Replace with your existing SSO login component */}
        </div>
      </section>

      <section className="relative hidden min-h-screen overflow-hidden lg:block">
        <LoginShowcase />
      </section>
    </main>
  );
}