import { cacheLife, cacheTag } from "next/cache";
import {
  getAnnouncement,
  getFaqs,
  getPlans,
  listPublishedPicks,
  listSettledPicks,
  listTodayPicks,
} from "@/lib/data/store";
import { CACHE_TAGS } from "@/lib/cache-tags";

/**
 * Cached read layer for public data. Runtime values (such as entitlement)
 * are passed as arguments so they become part of the cache key; VIP fields
 * are redacted here, before any HTML or RSC payload reaches the browser.
 */
export async function cachedTodayPicks(entitled: boolean) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.picks);
  return await listTodayPicks(entitled);
}

export async function cachedPublishedPicks(entitled: boolean) {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.picks);
  return await listPublishedPicks(entitled);
}

export async function cachedSettledPicks() {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.picks);
  return await listSettledPicks();
}

export async function cachedPlans() {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.plans);
  return await getPlans();
}

export async function cachedFaqs() {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.faqs);
  return getFaqs();
}

export async function cachedAnnouncement() {
  "use cache";
  cacheLife("hours");
  cacheTag(CACHE_TAGS.announcement);
  return await getAnnouncement();
}
