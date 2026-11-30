# Carver Pathways Evaluations — Redesign Proposal & Visual Design Guide (One-Page Premium)

> **Target Client:** Carver Pathways Evaluations (Fairfield, CT — In-Person & Virtual)
>
> **Current Contact:** Micki Carver, LCSW · `mickicarver@carverpathways.com` · `475-277-2906`
>
> **Scope:** Comprehensive redesign in a **Premium One-Page Landing Page** format
>
> **Aesthetic Direction:** *Warm Editorial Sanctuary* (Warm light mode, clinical-legal authority, and trauma-informed UX)
>
> **Document Purpose:** Designed to serve simultaneously as an **executive value proposal** for the practice leadership and as a **technical-visual specification (Design System)** ready for Figma or frontend development.

## Part I: Executive Summary (For Presentation to Micki Carver)

### 1. Starting Point & Opportunity

Carver Pathways Evaluations brings together a highly qualified clinical team (**Micki Carver, LCSW**, **Leyla Morency, LPC-A**, and **Nikeya Carter, LMSW**) around a deeply meaningful mission: translating complex experiences of trauma, abuse, or persecution into clinically rigorous psychological evaluations that support immigration cases in court.

However, the current website reflects neither the human warmth of the team nor the clinical authority that immigration attorneys and judges expect. Today, it functions like a static brochure with technical and structural friction that undermines trust within the first five seconds.

### 2. Diagnosis: Before vs. After

| Critical Area | Current Situation (`carverpathwaysevaluations.com`) | Proposed Redesign (Premium One-Page) | Direct Business Impact |
| ----- | ----- | ----- | ----- |
| **First Impression** | Generic template featuring a shopping cart icon (`0`) in the header despite selling no physical products. | Clean editorial header free of irrelevant e-commerce elements, anchored by a clear free consultation CTA. | Eliminates immediate doubts regarding professionalism and clinical legitimacy. |
| **Call-to-Action Clarity** | Above-the-fold copy prompts *"Search within our site..."* instead of inviting users to book; *"Contact us for more information"* is repeated 3 times. | **Dual above-the-fold pathways:** (1) *Schedule Free Phone Consultation* for clients/families and (2) *Refer a Client* for attorneys. | Increases qualified inquiries and reduces drop-offs caused by navigation confusion. |
| **B2B Audience (Attorneys)** | No dedicated section for law firms, even though the final clinical report is delivered directly to the client's immigration attorney. | Dedicated **For Immigration Attorneys** section highlighting clinical rigor, referral workflow, and expedited turnaround options. | Opens and professionalizes the highest-value recurring referral channel. |
| **Emotional Experience** | Dense walls of text paired with generic therapy stock imagery (*hands reaching toward the sky, notebook, open road*). | Trauma-informed design: warm palette, generous whitespace, clear 3-step process, and a human-centered team showcase. | Reduces anxiety for survivors arriving in a vulnerable state seeking help. |
| **Authority & Copywriting** | Grammatical errors in key service descriptions (*"persecution based forcing you to leave"*) and inconsistent tone. | Refined, empathetic, and legally accurate editorial copywriting in English, structured for multilingual expansion. | Projects the same precision attorneys expect to read in the final court-ready report. |
| **Multilingual Advantage** | Language selector only highlights `English`, hiding that the team speaks **Haitian Creole, French, and English**. | Visible language badges on clinician profiles and native readiness for a multilingual switcher (`EN / FR / HT / ES`). | Immediate competitive differentiator among Connecticut immigration evaluation practices. |

### 3. Dual-Audience Strategy

The landing page architecture is purpose-built to serve two distinct decision-makers:

1. **Clients, Survivors & Families (B2C — Safety & Clarity):**
   * *How they arrive:* Overwhelmed, navigating legal uncertainty, or carrying traumatic experiences.
   * *What they need to feel in 10 seconds:* "I am in a safe place, I will be heard without judgment, I understand the steps, and I can speak with someone for free first."

2. **Immigration Attorneys (B2B — Rigor & Efficiency):**
   * *How they arrive:* Looking for a reliable, licensed evaluator with verifiable credentials and fast turnaround for strict court deadlines.
   * *What they need to see in 10 seconds:* "These are licensed, trauma-trained clinicians (LCSW/LMSW/LPC-A), they offer expedited evaluations, and I can refer my client in two clicks."

## Part II: Visual System & Design Tokens (Technical Specification)

### 1. Aesthetic Concept: *Editorial Sanctuary*

This design deliberately avoids sterile hospital white and cliché clinical blue. Instead, it establishes a **warm, serene, contemporary editorial aesthetic**:

* **Calm Without Fragility:** Warm alabaster and linen backgrounds that soften eye strain and lower cognitive load.
* **Authority Without Coldness:** Deep Forest Sage paired with an editorial serif typeface that evokes respected publications, institutional trust, and groundedness.
* **Breathable Hierarchy:** Generous vertical spacing (`80px–128px` between sections) allowing visitors to process sensitive information at their own pace.

### 2. Color Palette (WCAG AA/AAA Verified)

| Semantic Token | Name | HEX | Primary Usage | Verified Contrast |
| ----- | ----- | ----- | ----- | ----- |
| `--bg-canvas` | Warm Alabaster | `#FAF7F2` | Main page background | Light base |
| `--bg-surface` | Soft Parchment | `#F2ECE1` | Alternating sections, process blocks, soft containers | Secondary surface |
| `--bg-card` | Pure Paper | `#FFFFFF` | Elevated cards, contact form, active accordion items | Elevated surface |
| `--bg-dark` | Sanctuary Pine | `#182E29` | **For Attorneys** section and editorial Footer | Dark base |
| `--brand-primary` | Deep Forest Sage | `#1E3A34` | Primary buttons, key headings, primary links | `11.8:1` on `#FAF7F2` (**AAA**) |
| `--brand-primary-hover` | Midnight Pine | `#142824` | `:hover` / `:active` state for primary buttons | `14.1:1` on `#FAF7F2` (**AAA**) |
| `--brand-sage-soft` | Mist Sage | `#E5EFEA` | Badge fills, language pills, soft icon containers | Decorative / UI |
| `--brand-accent` | Warm Clay | `#9E513B` | Warm accent for eyebrows, tags, subtle emphasis | `5.3:1` on `#FAF7F2` (**AA**) |
| `--brand-accent-light` | Sand Gold | `#D9B89C` | Subtle accents on dark background (`#182E29`) | `8.2:1` on `#182E29` (**AAA**) |
| `--text-primary` | Deep Charcoal Pine | `#1C2422` | Headlines and primary body text on light surfaces | `14.5:1` on `#FAF7F2` (**AAA**) |
| `--text-secondary` | Slate Olive | `#4A5552` | Supporting paragraphs, subheadings, metadata | `7.1:1` on `#FAF7F2` (**AAA**) |
| `--text-muted` | Soft Stone | `#626E6A` | Footnotes, placeholders, secondary microcopy | `4.8:1` on `#FAF7F2` (**AA**) |
| `--text-on-dark` | Warm Ivory | `#F5F1E9` | Primary text on `#182E29` | `13.0:1` (**AAA**) |
| `--border-subtle` | Linen Hairline | `#E3DDD2` | Dividers, card borders, default form inputs | Subtle border |
| `--border-strong` | Stone Border | `#C7BEB0` | Borders on `:hover` or focused inputs | Interactive UI |

#### Production-Ready CSS Custom Properties

```css
:root {
  /* Surfaces */
  --bg-canvas: #FAF7F2;
  --bg-surface: #F2ECE1;
  --bg-card: #FFFFFF;
  --bg-dark: #182E29;

  /* Brand & Accents */
  --brand-primary: #1E3A34;
  --brand-primary-hover: #142824;
  --brand-sage-soft: #E5EFEA;
  --brand-accent: #9E513B;
  --brand-accent-light: #D9B89C;

  /* Typography */
  --text-primary: #1C2422;
  --text-secondary: #4A5552;
  --text-muted: #626E6A;
  --text-on-dark: #F5F1E9;
  --text-on-dark-muted: #B8C4BF;

  /* Borders & Focus */
  --border-subtle: #E3DDD2;
  --border-strong: #C7BEB0;
  --focus-ring: rgba(30, 58, 52, 0.35);

  /* Radii */
  --radius-sm: 6px;
  --radius-md: 12px;
  --radius-lg: 20px;
  --radius-pill: 9999px;

  /* Shadows (warm tinted, never pure black) */
  --shadow-card: 0 4px 24px -4px rgba(28, 36, 34, 0.06), 0 1px 2px rgba(28, 36, 34, 0.04);
  --shadow-elevated: 0 16px 40px -8px rgba(28, 36, 34, 0.10);

  /* Motion */
  --ease-calm: cubic-bezier(0.22, 1, 0.36, 1);
  --duration-fast: 200ms;
  --duration-base: 450ms;
  --duration-slow: 650ms;
}
```

### 3. Typography System

A pairing of **2 Google Font families** chosen for editorial elegance, fast loading, and effortless legibility across devices:

* **Display / Headings:** `Newsreader` (Variable Optical Size — Weights `400`, `500`, `600` + `400 Italic`).
  *Why it works:* Conveys humanity, editorial stature, and legal credibility. Use *Italic* selectively on 1–2 key words in a headline for subtle emotional emphasis (e.g., *"Compassionate evaluations, built for immigration court."*).
* **UI / Body / Navigation:** `Plus Jakarta Sans` (Weights `400`, `500`, `600`, `700`).
  *Why it works:* Clean humanist geometric sans with open counters—highly readable for users navigating stress or reading in a second language.

#### Fluid Type Scale

| Role | Family | Size (`clamp`) | Weight | Line-height | Letter-spacing |
| ----- | ----- | ----- | ----- | ----- | ----- |
| **H1 (Hero)** | Newsreader | `clamp(2.5rem, 4.8vw, 4.25rem)` (`40px–68px`) | `400` / `500` | `1.08` | `-0.025em` |
| **H2 (Section)** | Newsreader | `clamp(2rem, 3.2vw, 3rem)` (`32px–48px`) | `400` / `500` | `1.15` | `-0.02em` |
| **H3 (Card / Subsection)** | Newsreader | `clamp(1.375rem, 2vw, 1.75rem)` (`22px–28px`) | `500` | `1.25` | `-0.01em` |
| **Eyebrow / Kicker** | Plus Jakarta Sans | `0.75rem` (`12px`) | `600` | `1.2` | `+0.12em` (UPPERCASE) |
| **Lead / Hero Subtitle** | Plus Jakarta Sans | `clamp(1.0625rem, 1.4vw, 1.25rem)` (`17px–20px`) | `400` | `1.6` | `0em` |
| **Body (Standard)** | Plus Jakarta Sans | `1rem` (`16px`) | `400` | `1.68` | `0em` |
| **Body Small / Meta** | Plus Jakarta Sans | `0.875rem` (`14px`) | `400` / `500` | `1.55` | `0em` |
| **Buttons / Nav** | Plus Jakarta Sans | `0.9375rem` (`15px`) | `600` | `1` | `0.01em` |

> **Calm Reading Rule:** No running body paragraph should exceed `65ch` in width (`max-width: 65ch`).

### 4. Grid & Spacing System

* **Max Container Width:** `1280px` centered with responsive side padding (`20px` mobile, `32px` tablet, `48px` desktop).
* **Desktop Grid:** `12 columns` with `gap: 24px` (or `32px` in editorial split sections).
* **Vertical Section Rhythm:**
  * Mobile: `72px` (`py-18`)
  * Desktop: `112px` to `128px` (`py-28` / `py-32`)
* **Base Spacing Scale:** Multiples of `4px` and `8px` (`8, 12, 16, 24, 32, 48, 64, 96, 128`).

## Part III: Landing Page Architecture (Section by Section)

The page unfolds across **10 narrative sections** designed to guide visitors from emotional safety and clarity to confident action without pressure.

### Section 1: Sticky Header (Clean Navigation)

* **Height:** `76px` desktop (`64px` mobile), translucent background `rgba(250, 247, 242, 0.88)` with `backdrop-filter: blur(12px)` and a `1px solid var(--border-subtle)` bottom border upon scrolling.
* **Structure (3 Zones):**
  * *Left:* Restrained typographic wordmark (`Carver Pathways` in Newsreader + small tracked `EVALUATIONS` in Plus Jakarta Sans).
  * *Center:* 5 clear anchor links: `Process` · `Evaluations` · `For Attorneys` · `Our Team` · `FAQ`.
  * *Right:* Discreet language switcher (`EN ▾` prepared for `ES / FR / HT`) + compact primary CTA button `Free Consultation`.
* **Removed Elements:** Shopping cart icon (`0`) and generic site search bar.

### Section 2: Asymmetric Editorial Hero (Above the Fold)

* **Layout:** 12-column grid — 7 columns of content on the left + 5 columns of editorial visual framing on the right.
* **Proposed Copy & Content:**
  * *Eyebrow:* `FAIRFIELD, CT · IN-PERSON & VIRTUAL APPOINTMENTS`
  * *H1:* `Compassionate psychological evaluations,` *`built for immigration court.`*
  * *Subtitle:* `Trauma-informed, clinically rigorous immigration evaluations for VAWA, Extreme Hardship, Asylum, U-Visa, and T-Visa cases—in a safe, non-judgmental space.`
  * *Dual CTA:*
    1. **Primary (`#1E3A34`):** `Schedule Free Consultation` (smooth scroll to contact form or direct call).
    2. **Secondary (Outline / Ghost):** `Attorney Referral →` (smooth scroll to `#for-attorneys`).
  * *Trust Micro-Indicators (3 subtle checked items below CTAs):*
    * `Free 15-min phone consultation`
    * `Expedited evaluations available`
    * `100% confidential & trauma-informed`
* **Right Column (Visual):** Vertical editorial photograph with soft rounded corners (`--radius-lg`) depicting a warm, sunlit consultation room (or a warm editorial portrait of Micki Carver), paired with an understated floating badge at the bottom-left: *"Virtual & In-Person · English, French & Haitian Creole"*.

### Section 3: Credentials & Trust Strip

* **Background:** `--bg-surface` (`#F2ECE1`), compact vertical padding (`28px`), top and bottom `1px solid var(--border-subtle)`.
* **Content (4 to 5 Horizontal Pillars):**
  * `Licensed Clinicians` (LCSW · LMSW · LPC-A)
  * `TF-CBT & Trauma Certified`
  * `Court-Ready Clinical Reports`
  * `In-Person (Fairfield, CT) & Telehealth`
  * `Multilingual Team` (English · French · Haitian Creole)

### Section 4: Why a Psychological Evaluation? (Purpose & Value)

* **Background:** `--bg-canvas` (`#FAF7F2`).
* **Layout:** 2 asymmetric columns (5-col sticky editorial narrative + 7-col stack of 3 value cards).
* **Editorial Copy (elevating the original site's core message):**
  * *Eyebrow:* `WHY IT MATTERS`
  * *H2:* `Immigration cases are human stories.` *`We help the court hear yours.`*
  * *Body:* `"The legal process often leaves little room to fully explain what a person or family has endured. A thorough psychological evaluation bridges that gap—providing adjudicating officers and immigration judges with a clear, clinically grounded account of your history and its impact."`
* **3 Value Pillars (Cards with `#E5EFEA` soft icon badges):**
  1. **A Safe, Non-Judgmental Space:** Evaluators trained in Trauma-Focused CBT who guide difficult conversations with dignity and care.
  2. **Clinically Grounded Documentation:** Comprehensive assessments covering personal, family, medical, work, and mental health history.
  3. **Direct Coordination With Your Attorney:** Written reports structured clearly to support your legal team's strategy before immigration court.

### Section 5: How It Works (3-Step Process)

* **Background:** `--bg-surface` (`#F2ECE1`).
* **UX Goal:** Remove fear of the unknown by clearly illustrating what to expect from start to finish.
* **Layout:** 3 equal horizontal cards (desktop) connected by a subtle editorial hairline.
  * **01 · Free Phone Consultation:** `Speak with our team at no cost to understand your case, confirm the evaluation length, and check if an expedited timeline is needed.`
  * **02 · Clinical Evaluation Session:** `Meet privately with your licensed evaluator—in person in Fairfield, CT or virtually from home—in a calm, supportive setting.`
  * **03 · Comprehensive Written Report:** `We synthesize our clinical findings into a thorough, court-ready evaluation delivered directly to you and your immigration attorney.`
* **Subtle Callout Bar Below Steps:** *Need an expedited report for an upcoming court deadline? Mention your timeline during your free consultation.*

### Section 6: Types of Immigration Evaluations (Interactive / Editorial Bento)

* **Background:** `--bg-canvas` (`#FAF7F2`).
* **Recommended Component:** **Vertical Sidebar Tabs on desktop / Clean Accordion on mobile** (prevents long walls of text and lets visitors focus only on their relevant visa category). *Alternative:* Editorial 5-card grid (2 featured cards on top + 3 below).
* **Refined Copy for All 5 Evaluations:**

| Evaluation | Short Tag | Refined Copy (Clear & Legally Accurate) |
| ----- | ----- | ----- |
| **Extreme & Exceptional Hardship** | `Waivers · Qualifying Relatives` | Explains the significant physical, mental, or emotional harm a U.S. citizen or lawful permanent resident relative would face if separated from their loved one or forced to relocate. *(Completed with the qualifying relative in the U.S.)* |
| **Asylum** | `Persecution & Fear of Return` | Documents the lasting psychological impact of oppression, deprivation, or persecution based on race, religion, nationality, political opinion, or membership in a particular social group—supporting a well-founded fear of return. |
| **VAWA** | `Violence Against Women Act` | Provides a safe, trauma-informed evaluation for survivors of mental, emotional, or physical abuse by a U.S. citizen or resident spouse/family member who are petitioning for independent legal status. |
| **U-Visa** | `Crime Survivors` | Assesses the substantial physical or psychological trauma suffered by victims of qualifying crimes committed within the United States to support their U-Visa petition. |
| **T-Visa** | `Trafficking Survivors` | Documents the severe psychological trauma experienced by survivors of human trafficking who were forced, coerced, or deceived into the United States. |

* **Contextual Footer CTA inside each item:** `Not sure which evaluation applies to your case? Book a free consultation →`

### Section 7: For Immigration Attorneys (High-Contrast B2B Section)

* **Background:** `--bg-dark` (`#182E29`) with `--text-on-dark` (`#F5F1E9`) text and `--brand-accent-light` (`#D9B89C`) accents.
* **Why Dark Mode Here:** Breaks visual rhythm on a long one-page layout and instantly signals a dedicated space for legal professionals.
* **Layout:** 2 columns — Left: B2B clinical value proposition; Right: elevated "Refer a Client" quick-action card.
* **Content:**
  * *Eyebrow:* `FOR IMMIGRATION ATTORNEYS`
  * *H2:* `Court-ready evaluations your legal team can rely on.`
  * *B2B Checklist (4 points):*
    * Thorough clinical assessments authored by licensed clinicians (LCSW, LMSW, LPC-A).
    * Trauma-informed interviews that protect client well-being while capturing essential clinical detail.
    * **Expedited turnaround** available for urgent hearings and filing deadlines.
    * Seamless communication directly with your firm from intake to final report delivery.
  * *Right Card (Direct Referral Box):*
    * Title: `Have a client who needs an evaluation?`
    * Light Button (`#FAF7F2` fill with `#182E29` text): `Refer a Client via Email` (`mailto:mickicarver@carverpathways.com?subject=Attorney%20Referral%20-%20Immigration%20Evaluation`)
    * Direct Phone: `Or call directly: (475) 277-2906`

### Section 8: Meet Our Evaluators (Warm, Human Team Showcase)

* **Background:** `--bg-canvas` (`#FAF7F2`).
* **Layout:**
  1. **Founder Spotlight (Full-width 2-column feature):**
     * **Micki Carver, LCSW** — *Founder & Lead Clinical Evaluator*
     * Editorial portrait (`4:5` aspect ratio, `--radius-lg`).
     * Structured biography (no wall of text): brief pull-quote on why she founded the practice + education (**MSW, Fordham University** · **BA, Ohio Wesleyan University**) + restrained credential pills (`Immigration Evaluations`, `TF-CBT`, `BPD Assessment & Treatment`, `Diversionary Probation Evaluations`).
  2. **Associate Evaluators (Equal 2-column grid underneath):**
     * **Leyla Morency, LPC-A**
       * *Highlighted Badge:* `English · Français · Kreyòl Ayisyen`
       * *Summary:* Master's in Counseling and Criminal Justice. As an immigrant from Haiti herself, Leyla brings deep cultural humility and an empathetic lens to every evaluation.
     * **Nikeya Carter, LMSW**
       * *Highlighted Badge:* `TF-CBT · Maternal & Perinatal Focus`
       * *Summary:* Experience across private practice and co-occurring disorders centers. Specializes in Trauma-Focused Cognitive Behavioral Therapy with dedicated focus on pregnancy and motherhood.

### Section 9: Frequently Asked Questions (Accessible Accordion)

* **Background:** `--bg-surface` (`#F2ECE1`).
* **Layout:** 2 columns (4-col heading + support CTA on the left; 8-col accordion with 6 essential questions on the right).
* **Recommended Questions (Addressing Real Visitor Concerns):**
  1. *How do I get started and what happens during the free phone consultation?*
  2. *Can I complete my psychological evaluation virtually?* (Yes — in-person in Fairfield, CT or virtual.)
  3. *How long does the evaluation take, and do you offer expedited reports?*
  4. *Do I need an immigration attorney before contacting Carver Pathways?*
  5. *Is everything I share during the evaluation confidential?*
  6. *What languages does your team offer?* (English, French, and Haitian Creole; inquire about interpreter coordination for other languages such as Spanish.)

### Section 10: Contact / Free Consultation + Editorial Footer

* **Conversion Block (`#contact`):**
  * **Background:** `--bg-canvas` (`#FAF7F2`).
  * **Layout:** Large elevated card (`#FFFFFF`, `1px solid var(--border-subtle)`, `--radius-lg`) split into 2 columns:
    * *Left (Calm Direct Contact):*
      * *H2:* `Take the first step in a safe space.`
      * *Phone:* `(475) 277-2906` (click-to-call)
      * *Email:* `mickicarver@carverpathways.com`
      * *Location:* `Fairfield, Connecticut (In-Person & Virtual)`
    * *Right (Low-Friction Consultation Request Form):*
      * Audience toggle: `I am seeking an evaluation` | `I am an immigration attorney`
      * Essential fields only: `Full Name`, `Phone or Email`, `Type of Evaluation` (dropdown with all 5 options + *Not sure yet*), `Preferred Language`, `Urgency / Court Deadline (Optional)`.
      * **Mandatory HIPAA-Aware Privacy Notice:** *"Please do not include sensitive clinical details in this form. We will discuss your case privately during your free phone consultation."*
      * Full-width button: `Request Free Phone Consultation`.
* **Editorial Footer:**
  * **Background:** `--bg-dark` (`#182E29`), light text, 4 clean columns: Brand & concise mission · Quick Links · Evaluations · Contact & Location.
  * Legal bottom bar: `© 2026 Carver Pathways Evaluations · Fairfield, CT · Privacy Policy` + crisis safety notice (*"If you are experiencing a mental health emergency, please call or text 988 or dial 911."*).

## Part IV: UI Component Library

### 1. Buttons

* **Primary:** `#1E3A34` fill, `#FAF7F2` text, `padding: 14px 26px`, `border-radius: 9999px` (soft pill) or `10px`, `200ms` transition. Hover: `#142824` + subtle lift `translateY(-1px)`.
* **Secondary (Outline):** Transparent fill, `1.5px solid #1E3A34` border, `#1E3A34` text. Hover: `#E5EFEA` fill.
* **Primary on Dark Background:** `#FAF7F2` fill, `#182E29` text. Hover: `#E5EFEA`.
* **Keyboard Focus Ring:** `outline: 2px solid #1E3A34; outline-offset: 3px;` applied consistently to every interactive element.

### 2. Cards

* `#FFFFFF` fill, `1px solid #E3DDD2` border, `border-radius: 16px`, `padding: 28px–32px`, `--shadow-card`.
* Subtle hover elevation (`2px` lift and `#C7BEB0` border) applied *only* to clickable cards.

### 3. Badges / Pills

* `#E5EFEA` fill, `#1E3A34` text, `font-size: 12px`, `font-weight: 600`, `padding: 6px 12px`, `border-radius: 9999px`.

### 4. FAQ Accordion

* Separated by `1px solid #E3DDD2` hairlines (or individual `#FFFFFF` cards), `+` icon smoothly rotating `45deg` on open, with proper `aria-expanded` and `aria-controls` attributes.

## Part V: Art Direction, Iconography & Motion

### 1. Photography Rules (Do vs. Don't)

| Use (Recommended Direction) | Avoid (Anti-Patterns to Eliminate) |
| ----- | ----- |
| Authentic, warmly lit portraits of Micki, Leyla, and Nikeya in natural or office settings. | Hands reaching into clouds/sky (current Hero image). |
| Serene therapy/office interiors with warm wood, indoor plants, comfortable seating, and natural window light. | Therapy clichés: people crying, heads in hands, generic notebooks and pens. |
| Subtle architectural or organic details (foliage, paper textures, warm daylight) where real photos are not yet available. | Legal clichés: judge gavels, scales of justice, oversaturated flags. |
| Cohesive warm color grading: soft, slightly desaturated tones with zero cold blue hospital tints. | Harsh contrast or artificial corporate stock smiles. |

### 2. Iconography

* **Recommended Library:** `Lucide Icons` or `Phosphor Icons` (Regular/Light weight).
* **Stroke & Sizing:** `stroke-width: 1.5px`, colored `#1E3A34` or `#9E513B`, consistently sized (`20px` or `24px`). Never mix solid filled icons with thin line icons.

### 3. Motion & Microinteractions (*Trauma-Informed Motion*)

Motion should feel like a slow, steady breath—never abrupt or flashy:

* **Scroll Reveals:** `opacity: 0 → 1` + `translateY(14px → 0)`, duration `550ms`, easing `cubic-bezier(0.22, 1, 0.36, 1)`.
* **Zero Aggressive Distractions:** Strictly prohibit exit-intent popups, flashing banners, fake urgency timers, or disorienting parallax scrolling.
* **Motion Accessibility:** Always implement `@media (prefers-reduced-motion: reduce)` to disable transforms and make state changes instantaneous.

## Part VI: Accessibility, Multilingual Readiness & Implementation Checklist

### 1. Accessibility Standards (WCAG 2.1 AA / AAA)

* **Contrast:** All primary text meets AAA (`> 7:1`); secondary/accent text meets at least AA (`> 4.5:1`).
* **Touch Targets:** All buttons, tabs, and form controls must be at least `44 × 44px` on mobile.
* **Semantic HTML:** Single `<h1>`, strict `h2 → h3` hierarchy, proper landmarks (`<header>`, `<main>`, `<section>`, `<footer>`), and a keyboard-accessible `Skip to content` link.
* **Plain Language:** Keep B2C sections warm and jargon-free; reserve clinical-legal terminology for the **For Attorneys** block.

### 2. Multilingual Strategy (i18n)

While the initial launch can be delivered in **English**, the layout is engineered from day one to support:

* **Priority 1:** `English (EN)`
* **Priority 2 (already spoken by the clinical team):** `Français (FR)` and `Kreyòl Ayisyen (HT)`
* **Priority 3 (high immigration demand):** `Español (ES)` *(with transparent notes on interpreter availability if applicable).*
* *Layout Note:* Allow ~20% horizontal breathing room in navigation links, tabs, and buttons, as French and Spanish copy typically expands 15–25% longer than English.

### 3. Implementation & Pitch Checklist

* [ ] **Step 1 (Interactive Web Prototype):** Build the one-page landing page in HTML/Tailwind or React following Part II tokens and Part III sections faithfully.
* [ ] **Step 2 (Asset Preparation):** Use refined editorial placeholders for the initial pitch and request authentic high-resolution portraits of Micki, Leyla, and Nikeya for launch.
* [ ] **Step 3 (Responsive QA):** Verify typography, tap targets, and contrast across mobile (`375px`), tablet (`768px`), and desktop (`1440px`).
* [ ] **Step 4 (Client Pitch to Micki Carver):** Present Part I (Executive Summary) alongside a live side-by-side comparison of the current site versus your interactive redesign prototype.