import type { ReactNode } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";

export function SiteShell({
  children,
  action,
}: {
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <>
      <Header action={action} />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}
