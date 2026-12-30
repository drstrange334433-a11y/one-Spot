# 01 — Product Requirements Document: OneSpot Tools

## Purpose
One fast website for everyday online tools, so users do not need to visit many sites. English only (LTR). Name and domain `onespot.example` are placeholders.

## Goals
- A visitor finds and runs a tool without logging in.
- Files are processed in the browser wherever possible.
- Optional account adds short-link management, analytics and favorites.
- Admin can moderate links and control tools and limits.

## Users and roles
| Role | Can do |
|---|---|
| Public | Use tools, create basic short links, report abuse, send contact/tool requests |
| User | Public + custom alias, expiry, link password, My Links, analytics, favorites, Image to URL, higher AI limit |
| Admin | User + moderation, users, tools, settings, blocked domains, messages |

## v1 tools (21) — scope is exactly what the approved All Tools screen lists
| Category | Tools (slug) |
|---|---|
| Links | link-shortener, qr-code, whatsapp-link |
| PDF | merge-pdf, split-pdf, compress-pdf, rotate-pdf, images-to-pdf, pdf-to-images |
| Image | background-remover, passport-photo, image-to-url |
| Text | word-counter, case-converter, json-formatter |
| Utilities | unit-converter, password-generator, bmi-calculator |
| AI | ai-summarizer, ai-translator, grammar-fix |

Plus the AI Assistant (tool finder).

## Out of scope for v1
Image resize/compress/crop/convert, age/percentage calculators, UUID and color tools, duplicate-line remover, OCR, speech to text, media downloaders, payments, ads, other languages.

## Business rules
1. Login is optional. Only account features and Image to URL require it.
2. Short link: http/https only; destination must not be a blocked domain or this site itself.
3. Auto codes are 6 random characters. Custom alias: 3–32 chars `[A-Za-z0-9-_]`, unique, not a reserved route word.
4. Custom alias, expiry, password and analytics require a free account.
5. Expired or disabled links show Link Unavailable and never redirect.
6. Creation rate limit per minute comes from admin settings (default 60 for users, anonymous 10).
7. AI daily limit: 5 for anonymous visitors, 25 for users (both editable by admin).
8. Image to URL: PNG, JPG, WebP, GIF; max 5 MB; delete after 1, 7 or 30 days.
9. Merge and other PDF tools: max 50 MB per file.
10. Suspended users cannot create links or upload images.
11. Reports and contact messages are stored for admin review.

## Non-functional
Responsive (390px to 1440px+), light/dark/system theme, keyboard accessible, lazy-load heavy libraries per tool, no secrets in the browser, clear empty/loading/error states.

## Success checklist
All 36 screens reachable; all 21 tools produce real output (AI tools after the AI step); no demo controls or fake numbers remain.
