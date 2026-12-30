#!/usr/bin/env python3
"""Generate Matchvertex-Build-Plan.pdf — reviewed execution brief."""

from pathlib import Path
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, white, black
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    PageBreak, KeepTogether, HRFlowable, ListFlowable, ListItem,
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT, TA_JUSTIFY
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

OUT = Path(__file__).resolve().parents[1] / "Matchvertex-Build-Plan.pdf"

# Brand tokens
INK = HexColor("#0B0F0C")
SURFACE = HexColor("#121816")
MUTED = HexColor("#8A968C")
TEXT = HexColor("#E8EDE9")
ACCENT = HexColor("#3DFA7A")
ACCENT_DIM = HexColor("#1A3D28")
RULE = HexColor("#243028")
WHITE = HexColor("#FFFFFF")
DARK = HexColor("#0B0F0C")


def styles():
    base = getSampleStyleSheet()
    s = {}
    s["cover_kicker"] = ParagraphStyle(
        "cover_kicker", parent=base["Normal"],
        fontName="Helvetica", fontSize=9, textColor=ACCENT,
        letterSpacing=3, spaceAfter=8, alignment=TA_LEFT,
    )
    s["cover_title"] = ParagraphStyle(
        "cover_title", parent=base["Normal"],
        fontName="Helvetica-Bold", fontSize=32, textColor=WHITE,
        leading=38, spaceAfter=10,
    )
    s["cover_sub"] = ParagraphStyle(
        "cover_sub", parent=base["Normal"],
        fontName="Helvetica", fontSize=11, textColor=MUTED,
        leading=16, spaceAfter=6,
    )
    s["meta"] = ParagraphStyle(
        "meta", parent=base["Normal"],
        fontName="Helvetica", fontSize=8, textColor=MUTED, leading=12,
    )
    s["h1"] = ParagraphStyle(
        "h1", parent=base["Normal"],
        fontName="Helvetica-Bold", fontSize=16, textColor=WHITE,
        spaceBefore=4, spaceAfter=10, leading=20,
    )
    s["h2"] = ParagraphStyle(
        "h2", parent=base["Normal"],
        fontName="Helvetica-Bold", fontSize=12, textColor=ACCENT,
        spaceBefore=14, spaceAfter=6, leading=16,
    )
    s["h3"] = ParagraphStyle(
        "h3", parent=base["Normal"],
        fontName="Helvetica-Bold", fontSize=10, textColor=TEXT,
        spaceBefore=10, spaceAfter=4, leading=14,
    )
    s["body"] = ParagraphStyle(
        "body", parent=base["Normal"],
        fontName="Helvetica", fontSize=9, textColor=TEXT,
        leading=13, spaceAfter=6, alignment=TA_JUSTIFY,
    )
    s["bullet"] = ParagraphStyle(
        "bullet", parent=base["Normal"],
        fontName="Helvetica", fontSize=9, textColor=TEXT,
        leading=12, leftIndent=12, spaceAfter=3,
    )
    s["small"] = ParagraphStyle(
        "small", parent=base["Normal"],
        fontName="Helvetica", fontSize=8, textColor=MUTED, leading=11,
    )
    s["cell"] = ParagraphStyle(
        "cell", parent=base["Normal"],
        fontName="Helvetica", fontSize=8, textColor=TEXT, leading=11,
    )
    s["cell_h"] = ParagraphStyle(
        "cell_h", parent=base["Normal"],
        fontName="Helvetica-Bold", fontSize=8, textColor=ACCENT, leading=11,
    )
    s["footer"] = ParagraphStyle(
        "footer", parent=base["Normal"],
        fontName="Helvetica", fontSize=7, textColor=MUTED, alignment=TA_CENTER,
    )
    s["verdict"] = ParagraphStyle(
        "verdict", parent=base["Normal"],
        fontName="Helvetica", fontSize=10, textColor=TEXT,
        leading=15, spaceAfter=8, alignment=TA_JUSTIFY,
    )
    return s


def header_footer(canvas, doc):
    canvas.saveState()
    w, h = A4
    # top rule
    canvas.setFillColor(INK)
    canvas.rect(0, 0, w, h, fill=1, stroke=0)
    canvas.setStrokeColor(RULE)
    canvas.setLineWidth(0.4)
    canvas.line(18 * mm, h - 14 * mm, w - 18 * mm, h - 14 * mm)
    canvas.setFont("Helvetica", 7)
    canvas.setFillColor(MUTED)
    canvas.drawString(18 * mm, h - 12 * mm, "MATCH VERTEX  ·  BUILD PLAN  ·  GRITTRIX TECHNOLOGIES")
    canvas.drawRightString(w - 18 * mm, h - 12 * mm, "Reviewed edition")
    # bottom
    canvas.line(18 * mm, 14 * mm, w - 18 * mm, 14 * mm)
    canvas.drawString(18 * mm, 10 * mm, "© 2026 Match Vertex  ·  Confidential")
    canvas.drawRightString(w - 18 * mm, 10 * mm, f"Page {doc.page}")
    canvas.restoreState()


def cover_page(canvas, doc):
    canvas.saveState()
    w, h = A4
    canvas.setFillColor(INK)
    canvas.rect(0, 0, w, h, fill=1, stroke=0)
    # accent bar
    canvas.setFillColor(ACCENT)
    canvas.rect(0, h - 6 * mm, w, 6 * mm, fill=1, stroke=0)
    # left accent stripe
    canvas.setFillColor(ACCENT_DIM)
    canvas.rect(0, 0, 4 * mm, h, fill=1, stroke=0)

    canvas.setFillColor(ACCENT)
    canvas.setFont("Helvetica", 9)
    canvas.drawString(22 * mm, h - 40 * mm, "G R I T T R I X   T E C H N O L O G I E S  ·  K A M P A L A")

    canvas.setFillColor(WHITE)
    canvas.setFont("Helvetica-Bold", 36)
    canvas.drawString(22 * mm, h - 62 * mm, "MATCH VERTEX")

    canvas.setFillColor(MUTED)
    canvas.setFont("Helvetica", 12)
    canvas.drawString(22 * mm, h - 74 * mm, "Build Plan  ·  Architecture & Execution Brief")

    canvas.setStrokeColor(RULE)
    canvas.setLineWidth(0.6)
    canvas.line(22 * mm, h - 82 * mm, w - 22 * mm, h - 82 * mm)

    y = h - 100 * mm
    meta = [
        ("Document", "Build Plan (execution brief)"),
        ("Status", "Reviewed · Ready to execute"),
        ("Prepared for", "Grittrix Technologies (CTO)"),
        ("Version", "v1.0 — 30 December 2026"),
        ("Companion docs", "README · PRD · Development Roadmap"),
    ]
    for label, val in meta:
        canvas.setFillColor(MUTED)
        canvas.setFont("Helvetica", 8)
        canvas.drawString(22 * mm, y, label.upper())
        canvas.setFillColor(TEXT)
        canvas.setFont("Helvetica", 10)
        canvas.drawString(22 * mm, y - 12, val)
        y -= 28

    canvas.setFillColor(ACCENT)
    canvas.setFont("Helvetica-Bold", 9)
    canvas.drawString(22 * mm, 40 * mm, "Precision. Analysis. Better Football Insights.")

    canvas.setFillColor(MUTED)
    canvas.setFont("Helvetica", 8)
    canvas.drawString(22 * mm, 28 * mm, "Quality over quantity. Taste, excellence, and trust by design.")
    canvas.restoreState()


def table(data, col_widths):
    styled = []
    for i, row in enumerate(data):
        styled.append([
            Paragraph(str(c), styles()["cell_h"] if i == 0 else styles()["cell"])
            for c in row
        ])
    t = Table(styled, colWidths=col_widths, repeatRows=1)
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), ACCENT_DIM),
        ("TEXTCOLOR", (0, 0), (-1, 0), ACCENT),
        ("BACKGROUND", (0, 1), (-1, -1), SURFACE),
        ("TEXTCOLOR", (0, 1), (-1, -1), TEXT),
        ("GRID", (0, 0), (-1, -1), 0.4, RULE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return t


def build():
    s = styles()
    doc = SimpleDocTemplate(
        str(OUT),
        pagesize=A4,
        leftMargin=18 * mm,
        rightMargin=18 * mm,
        topMargin=22 * mm,
        bottomMargin=20 * mm,
        title="Match Vertex — Build Plan",
        author="Grittrix Technologies",
    )

    story = []
    # Cover is drawn via onFirstPage; add spacer so flow starts on page 2
    story.append(PageBreak())

    # 01 Verdict
    story.append(Paragraph("01  ·  Verdict", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))
    story.append(Paragraph(
        "SureGamers is a <b>static marketing site + WhatsApp fulfillment</b>. "
        "Match Vertex wins by changing the architecture: product on the domain, "
        "payment → entitlement automatic, track record computed from settled picks, "
        "and Grittrix-level taste — simple, premium, purposeful motion.",
        s["verdict"],
    ))
    story.append(Paragraph(
        "This Build Plan is the execution brief. Companion documents: Matchvertex-README "
        "(overview & research), Matchvertex-PRD (requirements), Matchvertex-Development-Roadmap "
        "(phased delivery). All claims on the live site must come from real settled records — "
        "never fabricated statistics, fake certifications, or guaranteed-win language.",
        s["body"],
    ))

    # 02 Research
    story.append(Paragraph("02  ·  Research findings", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))

    story.append(Paragraph("SureGamers (competitor pattern)", s["h2"]))
    for b in [
        "Brochure HTML; no real login or gated member area on-site.",
        "Pay off-site → send receipt on WhatsApp → human unlock (5–15 minutes).",
        "Free tips in Telegram/WhatsApp; VIP product lives in chat, not on the domain.",
        "Trust via unverifiable counters (member counts, satisfaction %, years).",
        "Contradictory guarantee / refund copy across pages.",
    ]:
        story.append(Paragraph(f"•  {b}", s["bullet"]))

    story.append(Paragraph("Grittrix bar (how we design & ship)", s["h2"]))
    for b in [
        "Brand-first hero, one composition, generous space — not a dashboard dump.",
        "Dark surface + one confident accent; real product visible in the first viewport.",
        "Clear CTAs that route to real pages; Discover → Design → Build → Launch → Support.",
        "Stack: Next.js, React, TypeScript, Tailwind, Supabase, Mobile Money, WhatsApp.",
        "Simple but premium — no template spam, no purple AI-slop gradients.",
    ]:
        story.append(Paragraph(f"•  {b}", s["bullet"]))

    story.append(Paragraph("What Match Vertex changes", s["h2"]))
    story.append(table(
        [
            ["SureGamers", "Match Vertex", "Why it matters"],
            ["Static HTML brochure", "Next.js + TypeScript app", "Real states, SEO, maintainable product"],
            ["Manual receipt → WhatsApp", "Payment webhook → entitlement", "Instant VIP; fewer disputes"],
            ["Delivery in chat groups", "Gated picks on-site + chat alerts", "Product stays on our domain"],
            ["Unverifiable counters", "Track record from settled picks", "Trust becomes checkable"],
            ["Hype / template visuals", "Editorial sports-ledger UI", "Taste over “100% SURE” spam"],
        ],
        [48 * mm, 55 * mm, 55 * mm],
    ))

    story.append(PageBreak())

    # 03 Locked decisions
    story.append(Paragraph("03  ·  Locked product decisions", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))
    story.append(table(
        [
            ["Decision", "Choice"],
            ["Stack", "Next.js App Router + TypeScript + Tailwind + Framer Motion + Supabase"],
            ["Payments", "Flutterwave (Mobile Money + card); signed idempotent webhook → active subscription"],
            ["VIP delivery", "On-site gated picks (RLS); WhatsApp / Telegram = alerts + community"],
            ["Trust", "Public results ledger computed from settled picks only — never hand-typed stats"],
            ["Design", "Dark sports-ledger; pitch-green accent (#3DFA7A); editorial type; 150–300ms motion"],
            ["Tone", "Factual, calm; 18+ + responsible gambling; no guaranteed wins / fixed matches"],
        ],
        [40 * mm, 118 * mm],
    ))

    # 04 Sitemap
    story.append(Paragraph("04  ·  Site map (multi-page, CTA-linked)", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))
    story.append(Paragraph("Public routes", s["h2"]))
    story.append(table(
        [
            ["Route", "Purpose"],
            ["/", "Home — hero, about, services, community, picks preview, why us, how it works, FAQ"],
            ["/about", "About Us — company presentation"],
            ["/predictions", "Today’s Predictions + archive filters"],
            ["/vip", "VIP Packages / pricing + checkout start"],
            ["/results", "Settled track record + filterable ledger"],
            ["/contact", "Contact + WhatsApp / Telegram"],
            ["/faq", "Full FAQ"],
            ["/login · /auth/callback", "Magic link / OTP authentication"],
            ["/dashboard", "Member area — plan status, VIP access, history"],
            ["/terms · /privacy · /refund · /responsible-gambling", "Legal + 18+ notices"],
        ],
        [58 * mm, 100 * mm],
    ))
    story.append(Spacer(1, 8))
    story.append(Paragraph("Admin (role-guarded)", s["h2"]))
    story.append(Paragraph(
        "/admin · /admin/picks · /admin/plans · /admin/subscriptions · /admin/content",
        s["body"],
    ))
    story.append(Paragraph(
        "Primary nav: Home · About Us · Today’s Predictions · VIP Packages · Results · Contact Us · Login / VIP Members.",
        s["body"],
    ))

    # 05 Homepage
    story.append(Paragraph("05  ·  Homepage composition", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))
    story.append(Paragraph(
        "One job per section. Hero stays lean: brand + tagline + short intro + two CTAs + "
        "full-bleed stadium/pitch visual. No stat strips or floating badges in the first viewport.",
        s["body"],
    ))
    for i, line in enumerate([
        "Header — logo, nav, mobile collapse, Login",
        "Hero — MATCH VERTEX / Precision. Analysis. Better Football Insights. / Explore Predictions + Join VIP",
        "About Match Vertex",
        "Services — four interactive cards deep-linking to product pages",
        "Stay Connected — WhatsApp channel, Telegram, direct WhatsApp",
        "Today’s Predictions preview table — public open; VIP locked teaser → /vip",
        "Why Choose Match Vertex",
        "How It Works — three steps",
        "FAQ preview → /faq",
        "Footer — logo, nav, community, contact, legal, © 2026, 18+",
    ], 1):
        story.append(Paragraph(f"<b>{i:02d}</b>  {line}", s["bullet"]))

    story.append(PageBreak())

    # 06 Architecture
    story.append(Paragraph("06  ·  Architecture", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))
    story.append(Paragraph(
        "A single Next.js application backed by Supabase. Public pages use SSR/ISR for speed and SEO; "
        "interactive pieces (countdown, filters, motion, checkout) hydrate in the browser. "
        "Supabase PostgreSQL is the source of truth; Row Level Security enforces VIP entitlement.",
        s["body"],
    ))
    story.append(Paragraph("Layers", s["h2"]))
    for b in [
        "Frontend — App Router server components for pages; client components for countdown, filters, modals, motion, checkout.",
        "Backend — Next.js route handlers for secure mutations and payment webhooks; secrets never reach the client.",
        "Data — picks, plans, profiles, subscriptions, settlement_audit; track-record stats computed from settled picks.",
        "Entitlement — checkout → pending subscription → Flutterwave webhook → active → RLS unlocks VIP fields.",
        "Admin — role-guarded /admin for pick CRUD, scheduling, and result settlement with audit log.",
    ]:
        story.append(Paragraph(f"•  {b}", s["bullet"]))

    story.append(Paragraph("VIP payment flow", s["h2"]))
    for i, step in enumerate([
        "User selects a plan → pending subscription created with unique paymentRef.",
        "Client redirects to Flutterwave (Mobile Money / card).",
        "Provider calls /api/webhooks/payments; server verifies signature + idempotency.",
        "Subscription set active with startsAt / endsAt; RLS unlocks VIP tip fields.",
        "Member /dashboard reflects active plan; WhatsApp/Telegram is notification only.",
    ], 1):
        story.append(Paragraph(f"<b>{i}.</b>  {step}", s["bullet"]))

    story.append(Paragraph("Settle flow", s["h2"]))
    story.append(Paragraph(
        "Admin sets won / lost / void → server writes status + append-only settlement_audit → "
        "ISR revalidation refreshes /predictions and /results → track record recomputes. "
        "No counter is typed by hand.",
        s["body"],
    ))

    # 07 Data model
    story.append(Paragraph("07  ·  Data model", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))
    story.append(table(
        [
            ["Table", "Stores"],
            ["picks", "Match, league, kickoff, market, tip, odds, confidence, isVIP, status (pending|won|lost|void), timestamps"],
            ["plans", "Name, price, currency, durationDays, features, active"],
            ["profiles", "Contact, role (member|admin), createdAt"],
            ["subscriptions", "userId, planId, status, startsAt, endsAt, paymentRef, provider"],
            ["settlement_audit", "pickId, previousStatus, newStatus, adminId, settledAt (append-only)"],
        ],
        [40 * mm, 118 * mm],
    ))
    story.append(Spacer(1, 8))
    story.append(Paragraph(
        "RLS: published non-sensitive pick fields are public; full VIP tip fields require an active "
        "subscription for auth.uid() or role = admin. Members read only their own subscriptions.",
        s["body"],
    ))

    # 08 Design
    story.append(Paragraph("08  ·  Design & interaction", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))
    story.append(Paragraph(
        "Visual language: modern sports ledger — distinctive display font + readable UI font, "
        "tabular numerals for odds, textured dark surfaces (#0B0F0C / #121816), one pitch-green "
        "accent (#3DFA7A). Authentic stadium/pitch photography. Motion 150–300ms ease-out; "
        "transform/opacity only; honour prefers-reduced-motion.",
        s["body"],
    ))
    story.append(Paragraph("Avoid", s["h3"]))
    for b in [
        "Purple-on-white / indigo AI gradients; cream + terracotta cliché; broadsheet newspaper layouts.",
        "Fake counters, unverified testimonials, flashing “100% SURE” spam, dark patterns.",
        "Card soup in the hero; floating badges over hero media.",
    ]:
        story.append(Paragraph(f"•  {b}", s["bullet"]))

    story.append(PageBreak())

    # 09 Phases
    story.append(Paragraph("09  ·  Build sequence", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))
    story.append(table(
        [
            ["Phase", "Outcome"],
            ["0 · Brand foundation", "Assets, legal copy, sample picks, Flutterwave keys, community links locked"],
            ["1 · Design system", "Tokens + clickable hi-fi (Home → Predictions → VIP lock → Results → Dashboard)"],
            ["2A · Frontend foundation", "Scaffold, shell, public pages, SEO, empty/loading/error states"],
            ["2B · Data & admin", "Migrations, RLS, admin CRUD, settle + audit, ISR revalidation"],
            ["2C · Membership", "Auth, Flutterwave webhook entitlement, member dashboard"],
            ["2D · Polish", "Community CTAs, countdown, analytics, motion polish"],
            ["3 · QA & compliance", "Functional, responsive, a11y, Core Web Vitals, legal consistency"],
            ["4 · Launch", "Soft launch, monitor payments/access, iterate conversion"],
        ],
        [48 * mm, 110 * mm],
    ))

    # 10 Repo
    story.append(Paragraph("10  ·  Repository structure", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))
    story.append(Paragraph(
        "src/app/(public)/ — home, predictions, vip, results, about, contact, faq, legal<br/>"
        "src/app/(member)/dashboard/ — plan status, VIP access, history<br/>"
        "src/app/admin/ — picks, plans, subscriptions, content<br/>"
        "src/app/api/webhooks/payments/ — signed Flutterwave webhook<br/>"
        "src/components/ — pick rows, odds chip, countdown, pricing, ledger, nav, footer<br/>"
        "src/lib/supabase/ — typed clients + RLS-aware queries<br/>"
        "supabase/migrations/ — schema, RLS policies, settlement_audit trigger",
        s["body"],
    ))

    # 11 Compliance
    story.append(Paragraph("11  ·  Compliance & quality bar", s["h1"]))
    story.append(HRFlowable(width="100%", thickness=0.5, color=RULE, spaceAfter=10))
    for b in [
        "No fabricated statistics, fake certifications, or unverified testimonials.",
        "Every performance figure derived from settled picks with published calculation rules.",
        "18+ notice and Responsible Gambling page; Terms, Privacy, Refund published and consistent.",
        "Buttons and links route to real pages; admin can publish/settle without touching code.",
        "Responsive 360→1440px; keyboard navigation; prefers-reduced-motion; Core Web Vitals budgets.",
        "Payment webhooks signed + idempotent; no secrets in the client.",
    ]:
        story.append(Paragraph(f"•  {b}", s["bullet"]))

    story.append(Spacer(1, 16))
    story.append(HRFlowable(width="100%", thickness=0.5, color=ACCENT, spaceAfter=10))
    story.append(Paragraph(
        "END OF DOCUMENT  ·  Reviewed edition · 30 December 2026",
        s["footer"],
    ))
    story.append(Paragraph(
        "Match Vertex provides sports analysis for entertainment. Outcomes are never guaranteed.",
        s["footer"],
    ))

    def first_page(canvas, doc):
        cover_page(canvas, doc)

    def later_pages(canvas, doc):
        header_footer(canvas, doc)

    doc.build(story, onFirstPage=first_page, onLaterPages=later_pages)
    print(f"Wrote {OUT}")


if __name__ == "__main__":
    build()
