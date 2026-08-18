# E-Cell RBU Website - Project Handoff Document

## 📋 Overview

This is the official public website for **E-Cell RBU** (Entrepreneurship Cell of Ramdeobaba University, Nagpur). The site is built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Lucide React**.

**Current Status**: ~95% complete. Core pages (Home, About, Committee) are functional. Event data, committee data, and most assets are in place. Some placeholder content remains to be replaced with final assets.

---

## 🎯 Project Goals

- **Premium, modern, minimal** startup accelerator aesthetic
- **No recruitment CTAs** - E-Cell RBU is not currently open for recruitment
- **Historical event archive** - All events display as "Past Event" (computed from dates)
- **Scroll-driven animations** - Signature card cascade on About page
- **Fully responsive** - Tested at 375/390/430/768/1024/1440px
- **Accessible** - Semantic HTML, keyboard nav, reduced motion support
- **SEO-ready** - Metadata, Open Graph tags, sitemap-ready structure

---

## 📁 File Structure

```
ecell-app/
├── src/
│   ├── app/
│   │   ├── globals.css          # CSS variables, base styles, animations
│   │   ├── layout.tsx           # Root layout with metadata & fonts
│   │   ├── page.tsx             # Home page (Hero + sections)
│   │   ├── about/
│   │   │   └── page.tsx         # About page (Card Cascade + Who We Are)
│   │   └── committee/
│   │       └── page.tsx         # Committee page (Member cards)
│   │
│   ├── components/
│   │   ├── layout/
│   │   │   └── Navigation.tsx   # Navbar (sticky, mobile hamburger)
│   │   │
│   │   ├── sections/
│   │   │   ├── Hero.tsx         # Hero section with stats & logo card
│   │   │   ├── Footer.tsx       # Footer with links & social
│   │   │   ├── AboutCardCascade.tsx # Scroll-driven 2x2 card animation
│   │   │   ├── WhoWeAre.tsx     # Mission/Vision/Focus pillars
│   │   │   ├── EventsSection.tsx # Event cards grid
│   │   │   └── CommitteeSection.tsx # Member cards grid
│   │   │
│   │   └── ui/
│   │       ├── Button.tsx       # Reusable button with variants
│   │       └── SocialIcons.tsx   # Instagram, LinkedIn SVG icons
│   │
│   └── data/
│       ├── events.ts            # Event data + getEventStatus() logic
│       └── committee.ts         # Committee member data
│
├── public/
│   ├── logo.png, logo.svg       # E-Cell RBU logo
│   ├── favicon.ico              # Favicon
│   ├── favicon-16x16.png        # Favicon variants
│   ├── favicon-32x32.png
│   ├── apple-touch-icon.png
│   ├── og-image.jpg             # Open Graph image (1200x630)
│   └── site.webmanifest         # PWA manifest
│
├── package.json
├── next.config.ts
├── tsconfig.json
├── postcss.config.mjs
├── eslint.config.mjs
└── README.md
```

---

## 🎨 Design System

### Color Tokens (CSS Variables in globals.css)
```css
:root {
  /* Backgrounds */
  --bg-primary: #0a0f1a;
  --bg-surface: #0f1724;
  --bg-elevated: #151d2c;
  --bg-card-hover: #1a2435;
  
  /* Text */
  --text-primary: #ffffff;
  --text-secondary: #a0aec0;
  --text-muted: #718096;
  
  /* Borders */
  --border: #2d3748;
  --border-accent: #4fd1c7;
  
  /* Accent */
  --accent: #00d4ff;
  --accent-soft: rgba(0, 212, 255, 0.1);
  
  /* Gradients */
  --gradient-mesh: radial-gradient(at 20% 30%, #00d4ff15 0%, transparent 50%),
                   radial-gradient(at 80% 70%, #00d4ff10 0%, transparent 50%),
                   radial-gradient(at 50% 50%, #ffffff05 0%, transparent 30%);
}
```

### Typography
- **Headings**: Space Grotesk (400-700 weights)
- **Body**: Outfit (300-700 weights)
- Both loaded via `next/font/google` with `display: swap`

### Spacing Scale
Uses Tailwind's default scale: `4/8/12/16/24/32/48/64/96`

### Border Radius
```css
--radius-sm: 0.375rem;  /* 6px */
--radius-md: 0.5rem;   /* 8px */
--radius-lg: 0.75rem;  /* 12px */
--radius-xl: 1rem;     /* 16px */
--radius-2xl: 1.5rem;  /* 24px */
```

---

## 📄 Page Breakdown

### 1. Home Page (`/`)
**Components:**
- `Navigation` - Sticky navbar
- `Hero` - Full-screen hero with:
  - Tagline: "E-Cell RBU"
  - Headline: "Ideas. Innovation. Entrepreneurship."
  - Description
  - CTA buttons: "Explore E-Cell", "Meet the Committee"
  - **Stats cards** (3 in a row):
    - 85+ Startups Incubated (cyan)
    - ₹3Cr+ Funding Raised (green)
    - 20+ Mentors & Partners (violet)
    - Animated count-up on scroll
  - Logo card (right side, desktop only)
  - Scroll indicator
- `AboutCardCascade` - Scroll-driven 2x2 card animation
- `WhoWeAre` - Mission, Vision, Focus Areas, Impact Goal
- `EventsSection` - Event cards grid (limited to 4)
- `Footer`

### 2. About Page (`/about`)
**Components:**
- `Navigation`
- `AboutCardCascade` - Full scroll-driven animation
- `WhoWeAre` - Full content
- `EventsSection` - All events
- `Footer`

### 3. Committee Page (`/committee`)
**Components:**
- `Navigation`
- `CommitteeSection` - Member cards grid
- `Footer`

---

## 🔧 Key Features Implemented

### 1. Scroll-Driven Card Cascade Animation
**File:** `AboutCardCascade.tsx`

- Four cards enter from top-left corner one at a time
- Each new card pushes existing cards clockwise around a 2x2 grid
- Scroll-driven using Framer Motion's `useScroll` + `useTransform`
- **Mobile fallback**: Static grid (no animation)
- **Reduced motion**: Static grid (respects `prefers-reduced-motion`)

**Animation sequence:**
1. Card 1 → Slot 1 (top-left)
2. Card 2 → Slot 1, Card 1 → Slot 2 (top-right)
3. Card 3 → Slot 1, Card 2 → Slot 2, Card 1 → Slot 3 (bottom-right)
4. Card 4 → Slot 1, Card 3 → Slot 2, Card 2 → Slot 3, Card 1 → Slot 4 (bottom-left)

### 2. Event Status Logic
**File:** `data/events.ts`

```typescript
export function getEventStatus(endDateISO: string): "Past" | "Upcoming" {
  return new Date(endDateISO) < new Date() ? "Past" : "Upcoming";
}
```

- **No hardcoded status strings** - computed from ISO dates
- All 4 events currently show "Past Event" badge
- Future events will automatically show "Upcoming"

### 3. Animated Stats Counter
**File:** `Hero.tsx` (StatNumber component)

- Counts up from 0 when scrolled into view
- Uses `useInView` + `requestAnimationFrame`
- Ease-out cubic curve
- Respects `prefers-reduced-motion` (jumps to final value)
- Handles prefixes (₹) and suffixes (Cr+, +)

### 4. Responsive Design
- Mobile-first approach
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)
- Touch-friendly tap targets
- No horizontal overflow

---

## 📊 Data Files

### `data/events.ts`
Contains 4 events with full details:

1. **TRANSPRENEUR '26** - Jan 30-31, 2026
2. **EXPO – TECHSETU** - Feb 23, 2026
3. **VENTURE VAULT 2.0** - Sep 17-18, 2025
4. **IDEATHON '25** - Mar 25 & 28, 2025

Each event has:
- `title`, `subtitle`, `displayDate`
- `startDate`, `endDate` (ISO format for status computation)
- `venue`, `time`
- `image` path
- `highlights` array
- `tags` array
- `description`

### `data/committee.ts`
Committee member structure:

```typescript
export interface CommitteeMember {
  name: string;
  position: string;
  category: string;
  image: string;
  linkedin?: string;
  instagram?: string;
}
```

**Current state**: Placeholder data exists. Needs to be populated with actual committee member details.

---

## 🎯 Recent Changes Made

Based on your conversation, these changes were implemented:

### Hero Stats Updates
- Changed "50+ Startups Incubated" → **"85+ Startups Incubated"**
- Changed "₹2Cr+ Funding Raised" → **"₹3Cr+ Funding Raised"**
- Removed "500+ Founders Empowered"
- Aligned all 3 stats in **single row** using `grid grid-cols-3`

### Color Coding for Stats
Each stat card now has its own accent color:
- Startups Incubated: **Cyan** (#00d4ff)
- Funding Raised: **Green** (#34d399)
- Mentors & Partners: **Violet** (#a78bfa)

### Count-Up Animation
- Added `StatNumber` component with smooth counting
- Triggers when scrolled into view
- 1.4s duration with ease-out curve

---

## 🚀 How to Add/Edit Content

### Adding an Event
1. Open `src/data/events.ts`
2. Add new event object to the `events` array:
```typescript
{
  title: "NEW EVENT",
  subtitle: "Event tagline",
  displayDate: "DD Month YYYY",
  startDate: "YYYY-MM-DD",
  endDate: "YYYY-MM-DD",
  venue: "Location",
  time: "HH:MM AM/PM",
  image: "/events/new-event.jpg",
  highlights: ["Highlight 1", "Highlight 2"],
  tags: ["Tag1", "Tag2"],
  description: "Event description..."
}
```
3. Add image to `public/events/new-event.jpg`

### Adding a Committee Member
1. Open `src/data/committee.ts`
2. Add new member to the `committeeMembers` array:
```typescript
{
  name: "Full Name",
  position: "Position",
  category: "Leadership",
  image: "/committee/name.jpg",
  linkedin: "https://linkedin.com/in/username",
  instagram: "https://instagram.com/username"
}
```
3. Add photo to `public/committee/name.jpg` (square, consistent crop)

### Updating Hero Content
Edit `src/components/sections/Hero.tsx`:
- Headline: Line 84
- Description: Lines 93-94
- CTA buttons: Lines 103-112
- Stats: Lines 122-125

### Updating Colors
Edit CSS variables in `src/app/globals.css`:
```css
:root {
  --accent: #your-color;
  --bg-primary: #your-color;
  /* ... etc */
}
```

---

## 🎨 Assets Checklist

| Asset | Path | Status | Notes |
|-------|------|--------|-------|
| Logo (SVG) | `/public/logo.svg` | ✅ | Used in Hero, Navbar, Footer |
| Logo (PNG) | `/public/logo.png` | ✅ | Fallback for SVG |
| Favicon | `/public/favicon.ico` | ✅ | 32x32 |
| Favicon 16x16 | `/public/favicon-16x16.png` | ✅ | |
| Favicon 32x32 | `/public/favicon-32x32.png` | ✅ | |
| Apple Touch Icon | `/public/apple-touch-icon.png` | ✅ | 180x180 |
| OG Image | `/public/og-image.jpg` | ✅ | 1200x630 |
| Site Manifest | `/public/site.webmanifest` | ✅ | PWA manifest |
| Transpreneur '26 | `/public/events/transpreneur-26.svg` | ⚠️ | Currently SVG, should be JPG |
| Expo Techsetu | `/public/events/expo-techsetu.svg` | ⚠️ | Currently SVG, should be JPG |
| Venture Vault 2.0 | `/public/events/venture-vault-2.svg` | ⚠️ | Currently SVG, should be JPG |
| Ideathon '25 | `/public/events/ideathon-25.svg` | ⚠️ | Currently SVG, should be JPG |
| Committee Photos | `/public/committee/*.jpg` | ❌ | **NEEDS TO BE ADDED** |

**Action Items:**
1. Replace SVG event images with actual JPG posters
2. Add committee member photos to `/public/committee/`
3. Verify all image paths match the data files

---

## 🐛 Known Issues & TODOs

### High Priority
- [ ] **Committee photos missing** - Add actual member photos
- [ ] **Event posters** - Replace SVG placeholders with actual JPG images
- [ ] **Committee data** - Populate `data/committee.ts` with real member info

### Medium Priority
- [ ] **Mission/Vision** - Verify text in `WhoWeAre.tsx` matches official statements
- [ ] **Short description** - Update hero description with verified official text
- [ ] **Email addresses** - Update mailto links in CommitteeSection.tsx

### Low Priority (Enhancements)
- [ ] Add smooth scroll behavior
- [ ] Implement cursor-following spotlight effect
- [ ] Add testimonial section
- [ ] Add partner/sponsor logo ticker
- [ ] Add "Back to top" button
- [ ] Add loading skeleton for images

---

## 🚀 Deployment

### Prerequisites
- Node.js 18+ 
- npm or pnpm
- Vercel account (recommended)

### Local Development
```bash
cd ecell-app
npm install
npm run dev
```

### Build
```bash
npm run build
```

### Deploy to Vercel
1. Push to GitHub
2. Import project in Vercel
3. Deploy (zero configuration needed)

**Environment Variables**: None required (static site)

---

## 📝 Content Guidelines

### ✅ DO
- Use "E-Cell RBU" as primary name
- Use "Ramdeobaba University (RBU), Nagpur"
- Use "Explore E-Cell", "Discover More", "Meet the Committee"
- Compute event status from dates (don't hardcode)
- Use verified facts only

### ❌ DON'T
- Use "E-Cell Nagpur", "E-Cell RCOEM", "RCOEM E-Cell"
- Use recruitment CTAs: "Join Now", "Become a Member", "Apply Now", etc.
- Hardcode "Past" or "Upcoming" status strings
- Invent statistics, dates, or event details
- Use visible placeholder text like `[CONTENT TO BE PROVIDED]`

---

## 🔍 Key Files to Review

| File | Purpose | Notes |
|------|---------|-------|
| `src/app/layout.tsx` | Root layout, metadata, fonts | SEO metadata, OG tags |
| `src/app/globals.css` | Global styles, CSS variables | Design tokens |
| `src/data/events.ts` | Event data | Status computation logic |
| `src/data/committee.ts` | Committee data | **NEEDS POPULATION** |
| `src/components/sections/Hero.tsx` | Hero section | Stats, animations |
| `src/components/sections/AboutCardCascade.tsx` | Card animation | Complex scroll logic |
| `src/components/layout/Navigation.tsx` | Navbar | Sticky behavior |
| `src/components/sections/Footer.tsx` | Footer | Links, social |

---

## 💡 Tips for Another AI

1. **Start here**: Read `HANDOUT.md` (this file) and `README.md`
2. **Data first**: Check `data/events.ts` and `data/committee.ts` for content
3. **Assets**: Verify all images exist in `/public/`
4. **Test responsiveness**: Check at 375px, 768px, 1024px, 1440px
5. **Test accessibility**: 
   - Keyboard navigation
   - Screen reader (VoiceOver/NVDA)
   - Reduced motion preference
6. **Build test**: Always run `npm run build` before committing

---

## 📞 Support

For questions about:
- **Design decisions**: See `CLAUDE.md` (comprehensive spec)
- **Technical implementation**: See code comments in each file
- **Content**: Check `data/` directory
- **Assets**: Check `public/` directory

---

*Last updated: August 18, 2026*
*Project status: ~95% complete*
