import { Suspense } from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export function LoginAction() {
  return (
    <Link
      href="/login"
      className="btn btn-primary !px-4 !py-2 text-sm"
    >
      Login / VIP
    </Link>
  );
}

async function SessionActionInner() {
  const user = await getCurrentUser();
  if (!user) return <LoginAction />;
  return (
    <Link
      href={user.role === "admin" ? "/admin" : "/dashboard"}
      className="btn btn-primary !px-4 !py-2 text-sm"
    >
      {user.role === "admin" ? "Admin" : "VIP Members"}
    </Link>
  );
}

export function SessionAction() {
  return (
    <Suspense fallback={<LoginAction />}>
      <SessionActionInner />
    </Suspense>
  );
}
