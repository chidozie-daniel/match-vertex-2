import { revalidateTag, updateTag } from "next/cache";

export const CACHE_TAGS = {
  picks: "picks",
  plans: "plans",
  subscriptions: "subscriptions",
  faqs: "faqs",
  announcement: "announcement",
} as const;

/** Invalidate catalog caches after a server-side mutation. */
export function revalidateCatalogData() {
  revalidateTag(CACHE_TAGS.picks, "max");
  revalidateTag(CACHE_TAGS.plans, "max");
  revalidateTag(CACHE_TAGS.subscriptions, "max");
  revalidateTag(CACHE_TAGS.announcement, "max");
}

/** Read-your-own-writes invalidation for Server Actions. */
export function updateCatalogData() {
  updateTag(CACHE_TAGS.picks);
  updateTag(CACHE_TAGS.plans);
  updateTag(CACHE_TAGS.subscriptions);
  updateTag(CACHE_TAGS.announcement);
}
