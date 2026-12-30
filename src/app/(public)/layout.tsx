import { SiteShell } from "@/components/layout/SiteShell";
import { SessionAction } from "@/components/layout/SessionAction";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SiteShell action={<SessionAction />}>{children}</SiteShell>;
}
