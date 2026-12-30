# 04 — UI/UX Design Brief

> ## STRICT RULE — READ FIRST
> The **code inside `OneSpotTools_UI_Stitch.zip` (Google Drive) is the source of truth for the UI.** Use that code and design. Do not invent a new design. Do not change layout, colors, typography, spacing or components. Only convert to React and wire functionality, except for the listed corrections below.

## Zip layout
`stitch_markdown_spec_implementation/<screen>_desktop/code.html` and `<screen>_mobile/code.html` (plus `screen.png`), 36 screens. Tokens also in `onespot_tools_design_system.md`. Build **one responsive component per screen**: mobile file below 768px, desktop file from 768px. Admin sidebar becomes a drawer below 1024px.

## Tokens
- Primary `#4F46E5` (hover `#4338CA`), accent `#06B6D4`, background `#F8FAFC`, surface `#FFFFFF`, subtle `#F1F5F9`, text `#0F172A`, muted `#475569`, border `#E2E8F0`, outline `#94A3B8`
- Success `#16A34A`, warning `#D97706`, error `#DC2626`
- Categories (tint): Links `#4F46E5` (`#EEF2FF`), PDF `#DC2626` (`#FEF2F2`), Image `#16A34A` (`#F0FDF4`), Text `#D97706` (`#FFFBEB`), Utilities `#0891B2` (`#ECFEFF`), AI `#7C3AED` (`#F5F3FF`)
- Dark: primary `#8582FF`, hover `#A4A1FF`, on-primary `#0F0069`, background `#0B1120`, surface `#131B2E`, subtle `#1E293B`, text `#EEF0FF`, muted `#A3ABC4`, border `#283044`, outline `#6F778E`
- Font Inter 400/500/600/700. H1 40/48 (mobile 28/36), H2 28/36 (mobile 22/28), body 16/24, small 14/20
- Radius: 8, 12 (buttons/inputs), 16 (cards), full (chips). Shadow `0 4px 16px rgba(15,23,42,.06)`. Spacing 4/8/16/24/32/48/64
- Buttons min 44px, inputs 48px. Motion 120ms state, 200ms enter, 150ms exit
- Icons: **Material Symbols Outlined** (as in the Zip)

## Screen → route → component
| Screen folder prefix | Route | Component |
|---|---|---|
| home | `/` | HomePage |
| all_tools | `/tools` | AllToolsPage |
| search_results | `/search` | SearchPage |
| category_page | `/category/:slug` | CategoryPage |
| ai_assistant | `global panel` | AiAssistantPanel |
| link_shortener | `/tools/link-shortener` | LinkShortenerPage |
| short_link_result | `/tools/link-shortener/result` | ShortLinkResultPage |
| protected_link | `/:code` | ProtectedLinkView |
| link_unavailable | `/:code` | LinkUnavailableView |
| qr_code_generator | `/tools/qr-code` | QrCodePage |
| pdf_tool_upload | `/tools/{merge,split,compress,rotate}-pdf, /tools/images-to-pdf, /tools/pdf-to-images` | PdfToolPage |
| file_result | `same route, result state` | FileResult |
| background_remover | `/tools/background-remover` | BackgroundRemoverPage |
| passport_photo_maker | `/tools/passport-photo` | PassportPhotoPage |
| image_to_url | `/tools/image-to-url` | ImageToUrlPage |
| text_tool | `/tools/word-counter, /tools/case-converter, /tools/json-formatter` | TextToolPage |
| converter | `/tools/unit-converter, /tools/bmi-calculator` | ConverterPage |
| generator | `/tools/password-generator` | GeneratorPage |
| ai_text_tool | `/tools/ai-summarizer, /tools/ai-translator, /tools/grammar-fix` | AiTextPage |
| whatsapp_link | `/tools/whatsapp-link` | WhatsAppPage |
| sign_in | `/login` | SignInPage |
| reset_password | `/reset-password` | ResetPasswordPage |
| user_dashboard | `/dashboard` | DashboardPage |
| my_links | `/dashboard/links` | MyLinksPage |
| link_analytics | `/dashboard/links/:id` | LinkAnalyticsPage |
| account_settings | `/account` | AccountPage |
| report_abuse | `/report` | ReportPage |
| contact_and_about | `/contact (about section on same page)` | ContactPage |
| not_found | `*` | NotFoundPage |
| admin_dashboard | `/admin` | AdminDashboard |
| admin_links_and_reports | `/admin/links` | AdminLinks |
| admin_users | `/admin/users` | AdminUsers |
| admin_tools | `/admin/tools` | AdminTools |
| admin_settings | `/admin/settings` | AdminSettings |
| admin_messages | `/admin/messages` | AdminMessages |
| legal_page | `/privacy, /terms` | LegalPage |

## Required corrections
1. **Remove demo controls:** "Preview state / State" (assistant), "Processing/Success/Failure" switcher, reset-password step tabs, link-unavailable variant tabs, search "Results/Empty state" switch, "Toggle Empty State", "Preview validation error / wrong password / invalid file error / error / Limit State" links. Those states must happen from real logic.
2. **Replace all sample data** (names, counts, links, chart points, QR pictures) with real data or generated output.
3. **Dark mode:** some files (all admin screens, AI assistant, others) have no `dark:` classes. Apply the dark tokens consistently.
4. Where a popup, empty or error state is missing in a mobile or admin file, build it in the same modal/card style (e.g. My Links mobile empty state).
5. Wide admin tables: horizontal scroll so action buttons are never cut off.
6. AI Assistant button: icon-only on mobile, never covering content; not on admin pages.
7. Legal page text: remove the claim that AI text "is not used to train public models" (unverified); add that a salted hash of the IP address is kept briefly for abuse prevention. Show support email as a single constant.

## Images and icons
Only icons and placeholder areas; no photos needed for v1. Logo is the icon + "OneSpot Tools".

## Accessibility
Labels on all inputs, visible focus ring, focus trap and Esc on modals, aria-live for results, do not rely on color alone, contrast checked in both themes.
