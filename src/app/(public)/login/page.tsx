import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/LoginForm";
import { Reveal } from "@/components/ui/Reveal";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { safeNextPath } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to your Match Vertex VIP membership or admin console.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next: rawNext } = await searchParams;
  const next = safeNextPath(rawNext);
  const supabaseEnabled = isSupabaseConfigured();
  const demoEnabled = !supabaseEnabled && process.env.DEMO_AUTH !== "false";

  return (
    <div className="section-pad">
      <div className="container-mv max-w-lg">
        <Reveal>
          <h1 className="display mt-3 text-5xl text-text">Sign in</h1>
          <p className="mt-3 text-muted">
            Access your VIP selections, plan status and subscription history.
          </p>
        </Reveal>
        <div className="surface-card mt-8 p-6 sm:p-8">
          <LoginForm
            next={next}
            demoEnabled={demoEnabled}
            emailOnly={supabaseEnabled}
          />
        </div>
      </div>
    </div>
  );
}
