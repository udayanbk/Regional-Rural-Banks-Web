
import { ApplicationFormProvider } from "@/components/sp/application/ApplicationFormProvider";

export default function NewApplicationLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ApplicationFormProvider>
      {children}
    </ApplicationFormProvider>
  );
}
