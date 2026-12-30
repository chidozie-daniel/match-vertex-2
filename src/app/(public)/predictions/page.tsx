import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PicksExplorer } from "@/components/picks/PicksExplorer";
import { Reveal } from "@/components/ui/Reveal";
import { TableSkeleton } from "@/components/ui/TableSkeleton";
import { getEntitlement } from "@/lib/auth";
import { cachedPublishedPicks, cachedTodayPicks } from "@/lib/data/queries";

export const metadata: Metadata = {
  title: "Today’s Predictions",
  description:
    "Browse researched football predictions. Public selections are open; VIP selections unlock with membership.",
};

async function UnlockCta() {
  const { entitled } = await getEntitlement();
  if (entitled) return null;
  return (
    <Link href="/vip" className="btn btn-primary mt-6">
      Unlock VIP selections
    </Link>
  );
}

async function PredictionsContent() {
  const { entitled } = await getEntitlement();
  const [today, all] = await Promise.all([
    cachedTodayPicks(entitled),
    cachedPublishedPicks(entitled),
  ]);
  return <PicksExplorer today={today} all={all} />;
}

export default function PredictionsPage() {
  return (
    <div className="section-pad">
      <div className="container-mv">
        <Reveal>
          <h1 className="display mt-3 text-5xl text-text">
            Today’s Predictions
          </h1>
          <p className="mt-3 max-w-2xl text-muted">
            Filter by today’s slate or review the published archive. VIP rows
            remain locked until you have an active membership.
          </p>
          <Suspense fallback={null}>
            <UnlockCta />
          </Suspense>
        </Reveal>

        <div className="mt-12">
          <Suspense fallback={<TableSkeleton rows={5} />}>
            <PredictionsContent />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
