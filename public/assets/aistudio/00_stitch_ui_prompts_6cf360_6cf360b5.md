# 00 — Google Stitch UI Prompts: OneSpot Tools

> Naam "OneSpot Tools" aur domain onespot.example sirf placeholder hain. Naam final karne se pehle domain aur trademark check karein.

## A. Project Overview

- **Maqsad:** roz ke online tools ek jagah, tez aur aasaan.
- **Users:** students, job seekers, freelancers, dukandar, aam log.
- **Roles:** Public (bina login), User (history, short links, analytics), Admin.
- **Zaban:** sirf English (LTR).
- **Login:** ikhtiyari. **Database:** Supabase. **Hosting:** Cloudflare.

## B. Global Design Direction

Ye block har batch prompt mein pehle se shamil hai.

```text
PROJECT: "OneSpot Tools" - one website with many free everyday online tools (links, PDF, image, text, converters, AI). English only, LTR. Tools work without login; optional account saves history and short links. Admin panel included.

GLOBAL DESIGN (use exactly the same on every screen):
- Style: clean, modern, friendly, fast. Lots of white space, no clutter.
- Colors: Primary #4F46E5, Primary hover #4338CA, Accent #06B6D4, Background #F8FAFC, Surface #FFFFFF, Text #0F172A, Muted text #475569, Border #E2E8F0, Success #16A34A, Warning #D97706, Error #DC2626.
- Category colors (icon tiles only): Links #4F46E5, PDF #DC2626, Image #16A34A, Text #D97706, Utilities #0891B2, AI #7C3AED.
- Font: Inter. H1 40px desktop / 28px mobile, H2 28/22, body 16px, small 14px.
- Radius: cards 16px, buttons and inputs 12px. Soft shadow: 0 4px 16px rgba(15,23,42,0.06).
- Buttons: primary solid, secondary outlined, min height 44px. Inputs 48px with visible label.
- Icons: rounded outline style (Lucide-like).
- Shared header: logo, All Tools, categories menu, search, light/dark toggle, Log in button. Mobile: logo, search icon, menu drawer.
- Shared footer: categories, About, Contact, Privacy, Terms, Report Abuse.
- Admin screens: left sidebar (Dashboard, Links & Reports, Users, Tools, Settings, Messages); on mobile it becomes a drawer and tables become cards.
- Use realistic content, never lorem ipsum.
```

## C. Total Screens: 36 (Mobile + Desktop dono)

| # | Screen Name | Role | Purpose | Batch |
|---|---|---|---|---|
| 1 | Home | Public | Main landing and tool finder | 1 |
| 2 | All Tools | Public | Browse every tool | 1 |
| 3 | Search Results | Public | Search outcome | 1 |
| 4 | Category Page | Public | Tools of one category | 1 |
| 5 | AI Assistant | Public | Chat that finds the right tool | 1 |
| 6 | Link Shortener | Public | Create a short link | 2 |
| 7 | Short Link Result | Public | Show the created link | 2 |
| 8 | Protected Link | Public | Password gate before redirect | 2 |
| 9 | Link Unavailable | Public | Expired or blocked link | 2 |
| 10 | QR Code Generator | Public | Make QR codes | 2 |
| 11 | PDF Tool Upload | Public | Template for PDF tools | 3 |
| 12 | File Result | Public | Template for processing and result | 3 |
| 13 | Background Remover | Public | Template for image editing tools | 3 |
| 14 | Passport Photo Maker | Public | Passport and form photos | 3 |
| 15 | Image to URL | Public | Upload image and get a link | 3 |
| 16 | Text Tool | Public | Template for text tools | 4 |
| 17 | Converter | Public | Template for converters and calculators | 4 |
| 18 | Generator | Public | Template for generators | 4 |
| 19 | AI Text Tool | Public | Template for AI tools | 4 |
| 20 | WhatsApp Link | Public | Chat without saving a number | 4 |
| 21 | Sign In | Public | Log in and sign up | 5 |
| 22 | Reset Password | Public | Recover access | 5 |
| 23 | User Dashboard | User | Personal overview | 5 |
| 24 | My Links | User | Manage short links | 5 |
| 25 | Link Analytics | User | Clicks for one link | 5 |
| 26 | Account Settings | User | Profile and preferences | 6 |
| 27 | Report Abuse | Public | Report a harmful link | 6 |
| 28 | Contact and About | Public | Info and messages | 6 |
| 29 | Not Found | Public | 404 page | 6 |
| 30 | Admin Dashboard | Admin | Site overview | 6 |
| 31 | Admin Links and Reports | Admin | Moderation | 7 |
| 32 | Admin Users | Admin | Manage users | 7 |
| 33 | Admin Tools | Admin | Control tool listing | 7 |
| 34 | Admin Settings | Admin | Limits and safety | 7 |
| 35 | Admin Messages | Admin | Contact and tool requests | 7 |
| 36 | Legal Page | Public | Privacy and Terms template | 8 |

### Pehle version ke tools
Kai tools ek hi screen template use karenge, is liye har tool ki alag screen nahi chahiye.

| Category | Tools | Template screen |
|---|---|---|
| Links | Short link, QR code, WhatsApp link | 6, 10, 20 |
| PDF | Merge, split, compress, rotate, images to PDF, PDF to images | 11, 12 |
| Image | Background remover, resize, compress, crop, format convert, passport photo, image to URL | 13, 14, 15 |
| Text | Word counter, case converter, remove duplicate lines, JSON formatter | 16 |
| Utilities | Unit, age, percentage and BMI calculators; password, UUID and color tools | 17, 18 |
| AI | Summarizer, translator, grammar fix | 19 |

Baaqi tools (OCR, speech to text waghera) baad mein isi template par add honge.

## D. Batch Prompts

### Batch 1 — Screens 1-5

```text
PROJECT: "OneSpot Tools" - one website with many free everyday online tools (links, PDF, image, text, converters, AI). English only, LTR. Tools work without login; optional account saves history and short links. Admin panel included.

GLOBAL DESIGN (use exactly the same on every screen):
- Style: clean, modern, friendly, fast. Lots of white space, no clutter.
- Colors: Primary #4F46E5, Primary hover #4338CA, Accent #06B6D4, Background #F8FAFC, Surface #FFFFFF, Text #0F172A, Muted text #475569, Border #E2E8F0, Success #16A34A, Warning #D97706, Error #DC2626.
- Category colors (icon tiles only): Links #4F46E5, PDF #DC2626, Image #16A34A, Text #D97706, Utilities #0891B2, AI #7C3AED.
- Font: Inter. H1 40px desktop / 28px mobile, H2 28/22, body 16px, small 14px.
- Radius: cards 16px, buttons and inputs 12px. Soft shadow: 0 4px 16px rgba(15,23,42,0.06).
- Buttons: primary solid, secondary outlined, min height 44px. Inputs 48px with visible label.
- Icons: rounded outline style (Lucide-like).
- Shared header: logo, All Tools, categories menu, search, light/dark toggle, Log in button. Mobile: logo, search icon, menu drawer.
- Shared footer: categories, About, Contact, Privacy, Terms, Report Abuse.
- Admin screens: left sidebar (Dashboard, Links & Reports, Users, Tools, Settings, Messages); on mobile it becomes a drawer and tables become cards.
- Use realistic content, never lorem ipsum.

TASK: Design screens 1 to 5. For EACH screen create two versions: Desktop (1440px wide) and Mobile (390px wide). Name them exactly '<Screen Name> - Desktop' and '<Screen Name> - Mobile'. Keep header, footer, colors and components identical to earlier screens.

Screen 1: Home (Public) - Main landing and tool finder.
Hero 'What do you want to do today?' with large search bar and suggestion chips (Shorten a link, Compress PDF, Remove background). Six colored category cards, 'Popular tools' grid of 12, 'Recently used' row, 3 trust points (free, no login needed, most files stay on your device), floating AI Assistant button.

Screen 2: All Tools (Public) - Browse every tool.
Title, search box, category filter chips, grid of tool cards (icon, name, one-line description, favorite star) grouped by category.

Screen 3: Search Results (Public) - Search outcome.
Query 'pdf' with result count and tool cards. Also show the empty state: 'No tool found', suggestions and 'Request a tool' button.

Screen 4: Category Page (Public) - Tools of one category.
PDF Tools: colored header, short description, tool cards, short FAQ.

Screen 5: AI Assistant (Public) - Chat that finds the right tool.
Side panel on desktop, full screen on mobile. User writes 'I need to make my PDF smaller', assistant replies with a Compress PDF tool card and 'Open tool' button. Input, suggestion chips, typing and error states.

NAVIGATION: Logo -> Home. Search -> Search Results. Category card -> Category Page. Tool card -> that tool's screen. Log in -> Sign In, then User Dashboard (admins -> Admin Dashboard). Shorten button -> Short Link Result. Report link -> Report Abuse.
```

### Batch 2 — Screens 6-10

```text
PROJECT: "OneSpot Tools" - one website with many free everyday online tools (links, PDF, image, text, converters, AI). English only, LTR. Tools work without login; optional account saves history and short links. Admin panel included.

GLOBAL DESIGN (use exactly the same on every screen):
- Style: clean, modern, friendly, fast. Lots of white space, no clutter.
- Colors: Primary #4F46E5, Primary hover #4338CA, Accent #06B6D4, Background #F8FAFC, Surface #FFFFFF, Text #0F172A, Muted text #475569, Border #E2E8F0, Success #16A34A, Warning #D97706, Error #DC2626.
- Category colors (icon tiles only): Links #4F46E5, PDF #DC2626, Image #16A34A, Text #D97706, Utilities #0891B2, AI #7C3AED.
- Font: Inter. H1 40px desktop / 28px mobile, H2 28/22, body 16px, small 14px.
- Radius: cards 16px, buttons and inputs 12px. Soft shadow: 0 4px 16px rgba(15,23,42,0.06).
- Buttons: primary solid, secondary outlined, min height 44px. Inputs 48px with visible label.
- Icons: rounded outline style (Lucide-like).
- Shared header: logo, All Tools, categories menu, search, light/dark toggle, Log in button. Mobile: logo, search icon, menu drawer.
- Shared footer: categories, About, Contact, Privacy, Terms, Report Abuse.
- Admin screens: left sidebar (Dashboard, Links & Reports, Users, Tools, Settings, Messages); on mobile it becomes a drawer and tables become cards.
- Use realistic content, never lorem ipsum.

TASK: Design screens 6 to 10. For EACH screen create two versions: Desktop (1440px wide) and Mobile (390px wide). Name them exactly '<Screen Name> - Desktop' and '<Screen Name> - Mobile'. Keep header, footer, colors and components identical to earlier screens.

Screen 6: Link Shortener (Public) - Create a short link.
Long URL input, optional custom alias, optional expiry date, optional password, 'Shorten' button. Note that custom alias, expiry, password and analytics need a free account. Validation errors. 'How it works' steps.

Screen 7: Short Link Result (Public) - Show the created link.
Short URL onespot.example/x7Kp2 with Copy, Share, Open buttons, QR code with Download PNG, 'Create another', prompt to sign up to track clicks.

Screen 8: Protected Link (Public) - Password gate before redirect.
Centered card: password field, Continue button, destination domain preview, wrong-password error, Report link.

Screen 9: Link Unavailable (Public) - Expired or blocked link.
Card with variants: expired, removed for safety, not found. Button to Home.

Screen 10: QR Code Generator (Public) - Make QR codes.
Tabs: URL, Text, WiFi, Phone, WhatsApp. Color picker, logo upload, size; live preview; Download PNG and SVG.

NAVIGATION: Logo -> Home. Search -> Search Results. Category card -> Category Page. Tool card -> that tool's screen. Log in -> Sign In, then User Dashboard (admins -> Admin Dashboard). Shorten button -> Short Link Result. Report link -> Report Abuse.
```

### Batch 3 — Screens 11-15

```text
PROJECT: "OneSpot Tools" - one website with many free everyday online tools (links, PDF, image, text, converters, AI). English only, LTR. Tools work without login; optional account saves history and short links. Admin panel included.

GLOBAL DESIGN (use exactly the same on every screen):
- Style: clean, modern, friendly, fast. Lots of white space, no clutter.
- Colors: Primary #4F46E5, Primary hover #4338CA, Accent #06B6D4, Background #F8FAFC, Surface #FFFFFF, Text #0F172A, Muted text #475569, Border #E2E8F0, Success #16A34A, Warning #D97706, Error #DC2626.
- Category colors (icon tiles only): Links #4F46E5, PDF #DC2626, Image #16A34A, Text #D97706, Utilities #0891B2, AI #7C3AED.
- Font: Inter. H1 40px desktop / 28px mobile, H2 28/22, body 16px, small 14px.
- Radius: cards 16px, buttons and inputs 12px. Soft shadow: 0 4px 16px rgba(15,23,42,0.06).
- Buttons: primary solid, secondary outlined, min height 44px. Inputs 48px with visible label.
- Icons: rounded outline style (Lucide-like).
- Shared header: logo, All Tools, categories menu, search, light/dark toggle, Log in button. Mobile: logo, search icon, menu drawer.
- Shared footer: categories, About, Contact, Privacy, Terms, Report Abuse.
- Admin screens: left sidebar (Dashboard, Links & Reports, Users, Tools, Settings, Messages); on mobile it becomes a drawer and tables become cards.
- Use realistic content, never lorem ipsum.

TASK: Design screens 11 to 15. For EACH screen create two versions: Desktop (1440px wide) and Mobile (390px wide). Name them exactly '<Screen Name> - Desktop' and '<Screen Name> - Mobile'. Keep header, footer, colors and components identical to earlier screens.

Screen 11: PDF Tool Upload (Public) - Template for PDF tools.
Merge PDF: large drag-and-drop zone, file list with reorder and remove, 'Merge' button, note 'Files stay on your device'. Invalid file error.

Screen 12: File Result (Public) - Template for processing and result.
Progress bar state, then success state: file name, old and new size, Download, Start over, related tools. Failure state with Retry.

Screen 13: Background Remover (Public) - Template for image editing tools.
Upload zone, before/after comparison, background color choices, Download PNG. First-time note 'Loading AI model'.

Screen 14: Passport Photo Maker (Public) - Passport and form photos.
Upload, size presets (35x45 mm, 2x2 in, custom), crop with face guide, background color, printable sheet preview, Download.

Screen 15: Image to URL (Public) - Upload image and get a link.
Upload zone, 5 MB limit note, result with image link, Copy, delete-after option, content rules note. Show that login is required to upload.

NAVIGATION: Logo -> Home. Search -> Search Results. Category card -> Category Page. Tool card -> that tool's screen. Log in -> Sign In, then User Dashboard (admins -> Admin Dashboard). Shorten button -> Short Link Result. Report link -> Report Abuse.
```

### Batch 4 — Screens 16-20

```text
PROJECT: "OneSpot Tools" - one website with many free everyday online tools (links, PDF, image, text, converters, AI). English only, LTR. Tools work without login; optional account saves history and short links. Admin panel included.

GLOBAL DESIGN (use exactly the same on every screen):
- Style: clean, modern, friendly, fast. Lots of white space, no clutter.
- Colors: Primary #4F46E5, Primary hover #4338CA, Accent #06B6D4, Background #F8FAFC, Surface #FFFFFF, Text #0F172A, Muted text #475569, Border #E2E8F0, Success #16A34A, Warning #D97706, Error #DC2626.
- Category colors (icon tiles only): Links #4F46E5, PDF #DC2626, Image #16A34A, Text #D97706, Utilities #0891B2, AI #7C3AED.
- Font: Inter. H1 40px desktop / 28px mobile, H2 28/22, body 16px, small 14px.
- Radius: cards 16px, buttons and inputs 12px. Soft shadow: 0 4px 16px rgba(15,23,42,0.06).
- Buttons: primary solid, secondary outlined, min height 44px. Inputs 48px with visible label.
- Icons: rounded outline style (Lucide-like).
- Shared header: logo, All Tools, categories menu, search, light/dark toggle, Log in button. Mobile: logo, search icon, menu drawer.
- Shared footer: categories, About, Contact, Privacy, Terms, Report Abuse.
- Admin screens: left sidebar (Dashboard, Links & Reports, Users, Tools, Settings, Messages); on mobile it becomes a drawer and tables become cards.
- Use realistic content, never lorem ipsum.

TASK: Design screens 16 to 20. For EACH screen create two versions: Desktop (1440px wide) and Mobile (390px wide). Name them exactly '<Screen Name> - Desktop' and '<Screen Name> - Mobile'. Keep header, footer, colors and components identical to earlier screens.

Screen 16: Text Tool (Public) - Template for text tools.
Word Counter: large textarea, live stats cards, case converter buttons, Copy and Clear.

Screen 17: Converter (Public) - Template for converters and calculators.
Unit Converter: category tabs, two inputs with unit dropdowns, swap button, common conversions table.

Screen 18: Generator (Public) - Template for generators.
Password Generator: output with copy, length slider, character toggles, strength meter, Regenerate.

Screen 19: AI Text Tool (Public) - Template for AI tools.
Summarizer: input textarea, length options, Generate button, output panel, loading, daily limit reached state, note that text is sent to an AI service.

Screen 20: WhatsApp Link (Public) - Chat without saving a number.
Country code, phone number, optional message, generated wa.me link, Copy, Open WhatsApp, QR.

NAVIGATION: Logo -> Home. Search -> Search Results. Category card -> Category Page. Tool card -> that tool's screen. Log in -> Sign In, then User Dashboard (admins -> Admin Dashboard). Shorten button -> Short Link Result. Report link -> Report Abuse.
```

### Batch 5 — Screens 21-25

```text
PROJECT: "OneSpot Tools" - one website with many free everyday online tools (links, PDF, image, text, converters, AI). English only, LTR. Tools work without login; optional account saves history and short links. Admin panel included.

GLOBAL DESIGN (use exactly the same on every screen):
- Style: clean, modern, friendly, fast. Lots of white space, no clutter.
- Colors: Primary #4F46E5, Primary hover #4338CA, Accent #06B6D4, Background #F8FAFC, Surface #FFFFFF, Text #0F172A, Muted text #475569, Border #E2E8F0, Success #16A34A, Warning #D97706, Error #DC2626.
- Category colors (icon tiles only): Links #4F46E5, PDF #DC2626, Image #16A34A, Text #D97706, Utilities #0891B2, AI #7C3AED.
- Font: Inter. H1 40px desktop / 28px mobile, H2 28/22, body 16px, small 14px.
- Radius: cards 16px, buttons and inputs 12px. Soft shadow: 0 4px 16px rgba(15,23,42,0.06).
- Buttons: primary solid, secondary outlined, min height 44px. Inputs 48px with visible label.
- Icons: rounded outline style (Lucide-like).
- Shared header: logo, All Tools, categories menu, search, light/dark toggle, Log in button. Mobile: logo, search icon, menu drawer.
- Shared footer: categories, About, Contact, Privacy, Terms, Report Abuse.
- Admin screens: left sidebar (Dashboard, Links & Reports, Users, Tools, Settings, Messages); on mobile it becomes a drawer and tables become cards.
- Use realistic content, never lorem ipsum.

TASK: Design screens 21 to 25. For EACH screen create two versions: Desktop (1440px wide) and Mobile (390px wide). Name them exactly '<Screen Name> - Desktop' and '<Screen Name> - Mobile'. Keep header, footer, colors and components identical to earlier screens.

Screen 21: Sign In (Public) - Log in and sign up.
Tabs Log in / Sign up, email and password, Google button, forgot password link, 'Continue without account', validation errors.

Screen 22: Reset Password (Public) - Recover access.
Request email form, 'Check your inbox' state, new password form, success state.

Screen 23: User Dashboard (User) - Personal overview.
Greeting, stat cards (links, clicks, favorites), quick actions, recent links, favorite tools.

Screen 24: My Links (User) - Manage short links.
Search, table (short URL, destination, clicks, status, date) with copy, QR, edit, delete. Edit modal, delete confirmation, empty state.

Screen 25: Link Analytics (User) - Clicks for one link.
Date range, clicks line chart, countries, devices, referrers, empty state.

NAVIGATION: Logo -> Home. Search -> Search Results. Category card -> Category Page. Tool card -> that tool's screen. Log in -> Sign In, then User Dashboard (admins -> Admin Dashboard). Shorten button -> Short Link Result. Report link -> Report Abuse.
```

### Batch 6 — Screens 26-30

```text
PROJECT: "OneSpot Tools" - one website with many free everyday online tools (links, PDF, image, text, converters, AI). English only, LTR. Tools work without login; optional account saves history and short links. Admin panel included.

GLOBAL DESIGN (use exactly the same on every screen):
- Style: clean, modern, friendly, fast. Lots of white space, no clutter.
- Colors: Primary #4F46E5, Primary hover #4338CA, Accent #06B6D4, Background #F8FAFC, Surface #FFFFFF, Text #0F172A, Muted text #475569, Border #E2E8F0, Success #16A34A, Warning #D97706, Error #DC2626.
- Category colors (icon tiles only): Links #4F46E5, PDF #DC2626, Image #16A34A, Text #D97706, Utilities #0891B2, AI #7C3AED.
- Font: Inter. H1 40px desktop / 28px mobile, H2 28/22, body 16px, small 14px.
- Radius: cards 16px, buttons and inputs 12px. Soft shadow: 0 4px 16px rgba(15,23,42,0.06).
- Buttons: primary solid, secondary outlined, min height 44px. Inputs 48px with visible label.
- Icons: rounded outline style (Lucide-like).
- Shared header: logo, All Tools, categories menu, search, light/dark toggle, Log in button. Mobile: logo, search icon, menu drawer.
- Shared footer: categories, About, Contact, Privacy, Terms, Report Abuse.
- Admin screens: left sidebar (Dashboard, Links & Reports, Users, Tools, Settings, Messages); on mobile it becomes a drawer and tables become cards.
- Use realistic content, never lorem ipsum.

TASK: Design screens 26 to 30. For EACH screen create two versions: Desktop (1440px wide) and Mobile (390px wide). Name them exactly '<Screen Name> - Desktop' and '<Screen Name> - Mobile'. Keep header, footer, colors and components identical to earlier screens.

Screen 26: Account Settings (User) - Profile and preferences.
Name, email, change password, theme, favorite tools, delete account with confirmation.

Screen 27: Report Abuse (Public) - Report a harmful link.
Short URL, reason dropdown, details, optional email, Submit, success state.

Screen 28: Contact and About (Public) - Info and messages.
Short about section, contact form, tool request option, success state.

Screen 29: Not Found (Public) - 404 page.
Friendly illustration area, search bar, popular tools.

Screen 30: Admin Dashboard (Admin) - Site overview.
Stats (users, links, clicks today, open reports), usage chart, top tools, latest reports.

NAVIGATION: Logo -> Home. Search -> Search Results. Category card -> Category Page. Tool card -> that tool's screen. Log in -> Sign In, then User Dashboard (admins -> Admin Dashboard). Shorten button -> Short Link Result. Report link -> Report Abuse.
```

### Batch 7 — Screens 31-35

```text
PROJECT: "OneSpot Tools" - one website with many free everyday online tools (links, PDF, image, text, converters, AI). English only, LTR. Tools work without login; optional account saves history and short links. Admin panel included.

GLOBAL DESIGN (use exactly the same on every screen):
- Style: clean, modern, friendly, fast. Lots of white space, no clutter.
- Colors: Primary #4F46E5, Primary hover #4338CA, Accent #06B6D4, Background #F8FAFC, Surface #FFFFFF, Text #0F172A, Muted text #475569, Border #E2E8F0, Success #16A34A, Warning #D97706, Error #DC2626.
- Category colors (icon tiles only): Links #4F46E5, PDF #DC2626, Image #16A34A, Text #D97706, Utilities #0891B2, AI #7C3AED.
- Font: Inter. H1 40px desktop / 28px mobile, H2 28/22, body 16px, small 14px.
- Radius: cards 16px, buttons and inputs 12px. Soft shadow: 0 4px 16px rgba(15,23,42,0.06).
- Buttons: primary solid, secondary outlined, min height 44px. Inputs 48px with visible label.
- Icons: rounded outline style (Lucide-like).
- Shared header: logo, All Tools, categories menu, search, light/dark toggle, Log in button. Mobile: logo, search icon, menu drawer.
- Shared footer: categories, About, Contact, Privacy, Terms, Report Abuse.
- Admin screens: left sidebar (Dashboard, Links & Reports, Users, Tools, Settings, Messages); on mobile it becomes a drawer and tables become cards.
- Use realistic content, never lorem ipsum.

TASK: Design screens 31 to 35. For EACH screen create two versions: Desktop (1440px wide) and Mobile (390px wide). Name them exactly '<Screen Name> - Desktop' and '<Screen Name> - Mobile'. Keep header, footer, colors and components identical to earlier screens.

Screen 31: Admin Links and Reports (Admin) - Moderation.
Tabs Links / Reports, filters, Disable link, Block domain, Dismiss report, confirmation modal.

Screen 32: Admin Users (Admin) - Manage users.
Search, table (name, email, role, links, status), view details, suspend with confirmation.

Screen 33: Admin Tools (Admin) - Control tool listing.
Table of tools with category, enabled toggle, featured toggle, order, edit name and description modal.

Screen 34: Admin Settings (Admin) - Limits and safety.
Rate limits, AI daily limit, upload size, blocked domains list, announcement banner, Save with success message.

Screen 35: Admin Messages (Admin) - Contact and tool requests.
Inbox list, message detail, mark as resolved, empty state.

NAVIGATION: Logo -> Home. Search -> Search Results. Category card -> Category Page. Tool card -> that tool's screen. Log in -> Sign In, then User Dashboard (admins -> Admin Dashboard). Shorten button -> Short Link Result. Report link -> Report Abuse.
```

### Batch 8 — Screens 36-36

```text
PROJECT: "OneSpot Tools" - one website with many free everyday online tools (links, PDF, image, text, converters, AI). English only, LTR. Tools work without login; optional account saves history and short links. Admin panel included.

GLOBAL DESIGN (use exactly the same on every screen):
- Style: clean, modern, friendly, fast. Lots of white space, no clutter.
- Colors: Primary #4F46E5, Primary hover #4338CA, Accent #06B6D4, Background #F8FAFC, Surface #FFFFFF, Text #0F172A, Muted text #475569, Border #E2E8F0, Success #16A34A, Warning #D97706, Error #DC2626.
- Category colors (icon tiles only): Links #4F46E5, PDF #DC2626, Image #16A34A, Text #D97706, Utilities #0891B2, AI #7C3AED.
- Font: Inter. H1 40px desktop / 28px mobile, H2 28/22, body 16px, small 14px.
- Radius: cards 16px, buttons and inputs 12px. Soft shadow: 0 4px 16px rgba(15,23,42,0.06).
- Buttons: primary solid, secondary outlined, min height 44px. Inputs 48px with visible label.
- Icons: rounded outline style (Lucide-like).
- Shared header: logo, All Tools, categories menu, search, light/dark toggle, Log in button. Mobile: logo, search icon, menu drawer.
- Shared footer: categories, About, Contact, Privacy, Terms, Report Abuse.
- Admin screens: left sidebar (Dashboard, Links & Reports, Users, Tools, Settings, Messages); on mobile it becomes a drawer and tables become cards.
- Use realistic content, never lorem ipsum.

TASK: Design screens 36 to 36. For EACH screen create two versions: Desktop (1440px wide) and Mobile (390px wide). Name them exactly '<Screen Name> - Desktop' and '<Screen Name> - Mobile'. Keep header, footer, colors and components identical to earlier screens.

Screen 36: Legal Page (Public) - Privacy and Terms template.
Privacy Policy layout with table of contents, readable sections, last updated date.

NAVIGATION: Logo -> Home. Search -> Search Results. Category card -> Category Page. Tool card -> that tool's screen. Log in -> Sign In, then User Dashboard (admins -> Admin Dashboard). Shorten button -> Short Link Result. Report link -> Report Abuse.
```

## E. Istemal Ki Hidayat
1. Stitch mein ek hi project banayein aur batches 1 se 7 tak tarteeb se dein.
2. Har batch ke baad check karein ke 5 screens Desktop aur Mobile dono mein bani hain. Kam hon to likhein: "Create the missing screens listed above with the same design."
3. Agar Stitch ek dafa mein itni screens na banaye, to pehle Desktop versions aur phir Mobile versions mangein.
4. Screen ke naam upar wali table jaise hi rakhein.
5. Design badalne lage to likhein: "Match the header, colors, fonts and cards of the Home screen exactly."
6. Aakhir mein saari screens select karke UI code ki Zip export karein. Agar export ka option alag nazar aaye to screenshot bhej dein.
7. Zip Claude ko review ke liye dein. Review pass hone ke baad hi Google Drive mein upload karein.
