import type { Metadata } from "next";
import { setAnnouncementAction } from "@/app/admin/actions";
import { getAnnouncement } from "@/lib/data/store";
import { requireAdmin } from "@/lib/auth";
import { brand } from "@/lib/brand";

export const metadata: Metadata = { title: "Site Content" };

export default async function AdminContentPage() {
  await requireAdmin();
  const announcement = await getAnnouncement();

  return (
    <div>
      <h1 className="display mt-3 text-5xl text-text">Site content</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Publish a short banner above the homepage hero. Legal copy and contact
        links live in <code className="text-text">src/lib/brand.ts</code> and the
        legal pages so compliance wording stays reviewed.
      </p>

      <section className="surface-card mt-10 max-w-2xl p-6">
        <h2 className="font-display text-2xl text-text">Site announcement</h2>
        <p className="mt-1 text-sm text-muted">
          Maximum 240 characters. Leave blank to hide the banner.
        </p>
        <form action={setAnnouncementAction} className="mt-5 space-y-4">
          <textarea
            name="announcement"
            rows={3}
            maxLength={240}
            defaultValue={announcement ?? ""}
            placeholder="Example: Weekend VIP slate is live — kickoff schedule updated."
            className="w-full rounded-lg border border-rule bg-ink p-3 text-sm text-text placeholder:text-muted focus:border-accent focus:outline-none"
          />
          <button type="submit" className="btn btn-primary">
            Save announcement
          </button>
        </form>
      </section>

      <section className="surface-card mt-6 max-w-2xl p-6 text-sm">
        <h2 className="font-display text-xl text-text">Contact channels</h2>
        <ul className="mt-4 space-y-2 text-muted">
          <li>Email: <span className="text-text">{brand.contact.email}</span></li>
          <li>Phone: <span className="text-text">{brand.contact.phone}</span></li>
          <li>
            Direct WhatsApp:{" "}
            <a href={brand.contact.whatsappDirect} className="text-accent underline" target="_blank" rel="noopener noreferrer">
              Open link
            </a>
          </li>
          <li>
            Telegram channel:{" "}
            <a href={brand.contact.telegramChannel} className="text-accent underline" target="_blank" rel="noopener noreferrer">
              Open link
            </a>
          </li>
        </ul>
      </section>
    </div>
  );
}
