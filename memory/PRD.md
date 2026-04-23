# Empowered Pregnancy - Product Requirements Document

## Original Problem Statement
Build a full production-ready pregnancy care web application called "Empowered Pregnancy" with a clean, professional medical-themed UI and modern premium user experience. Use Medical Blue (#2E86DE) + White + Soft Green (#58D68D) color theme. Emotional, trustworthy, healthcare-focused for pregnant women and mothers.

## Tech Stack (Final)
- **Frontend**: React 19 + Tailwind CSS + Framer Motion + Shadcn UI
- **Backend**: FastAPI (Python) + MongoDB
- **Auth**: JWT-based with bcrypt
- **AI**: GPT-4o via Emergent LLM Key (emergentintegrations)
- **Payments**: Stripe (test mode via emergentintegrations)
- **PDF**: ReportLab for certificate generation
- **Fonts**: Outfit (headings) + Manrope (body)

## User Personas
- First-time pregnant mothers seeking guidance and community
- Expectant mothers tracking pregnancy week-by-week
- Parents preparing for labor, delivery, and newborn care

## Core Requirements (Static)
1. Landing page with 9-month embryo chakra visualization
2. Auth system (register/login)
3. Dashboard with pregnancy tracking
4. Pregnancy Journey (month/week guides)
5. Health & Wellness (nutrition, exercise, yoga, mental health)
6. Parenting Preparation (labor, hospital checklist, newborn, feeding, partner)
7. 10 Courses (5 free + 5 paid via Stripe)
8. Community forum with unlimited nested replies
9. Resources (articles, videos, podcasts, products, providers, pregnancy loss support)
10. About Us (mission, team, testimonials)
11. AI healthcare chatbot (floating panel)
12. PDF certificate download on course completion
13. Newsletter signup
14. Review system (only after course completion)

## Implemented Features (2026-02-18)
### Backend (100% tested - 32/32 tests passed)
- ✅ JWT auth (register/login/me) with bcrypt
- ✅ 10 courses seeded (5 free, 5 paid $34.99-$54.99)
- ✅ Course enrollment, completion, reviews (completion-gated)
- ✅ Community posts with unlimited nested replies (parent_reply_id)
- ✅ AI chatbot endpoint (GPT-4o streaming)
- ✅ Stripe checkout session creation + status polling
- ✅ Newsletter subscription
- ✅ Bookmarks
- ✅ Dashboard stats
- ✅ PDF certificate generation (ReportLab)

### Frontend
- ✅ Beautiful landing page with hero, 9-month circular embryo visualization (framer-motion)
- ✅ Why Choose Us, Testimonials, Newsletter, Footer
- ✅ Login/Register pages (JWT)
- ✅ Dashboard layout with sidebar navigation
- ✅ Floating AI chatbot panel (typing animation, clear chat)
- ✅ Dashboard page with pregnancy progress tracker
- ✅ Pregnancy Journey (monthly tabs + weekly 1-40 grid)
- ✅ Health & Wellness (nutrition/exercise/yoga/mental tabs)
- ✅ Parenting Prep (labor/checklist/newborn/feeding/partner tabs)
- ✅ Courses listing + Course detail with Stripe payment flow
- ✅ Community forum + Post detail with nested replies
- ✅ Resources (articles/videos/podcasts/products/providers/support tabs)
- ✅ About Us (mission/stats/team/testimonials/values)
- ✅ PaymentSuccess page with polling

### Design System
- ✅ Medical Blue (#2E86DE) + White + Soft Green (#58D68D) + Light BG (#EAF6FF)
- ✅ Outfit + Manrope fonts via Google Fonts
- ✅ Rounded-2xl cards, shadow transitions, hover animations
- ✅ Framer Motion entrance + hover animations

## Deferred / Pending (P1/P2)
- **P1**: Google OAuth (needs user's Client ID/Secret from console.cloud.google.com)
- **P1**: Resend email integration for payment confirmations (needs user's API key from resend.com)
- **P2**: Notification bell UI in header with unread badge count
- **P2**: Bookmark button in individual content pages
- **P2**: Thumbs up/down feedback UI on AI chat messages
- **P2**: Real-time course progress tracking (currently manual "mark complete")
- **P2**: Featured course badges
- **P2**: Pregnancy week input/update UI in dashboard

## Test Credentials
- Email: testmom@example.com
- Password: TestPass123

## Environment Variables
- EMERGENT_LLM_KEY (configured)
- STRIPE_API_KEY=sk_test_emergent (configured)
- JWT_SECRET (configured)
- MONGO_URL, DB_NAME (template defaults)

## Iteration 2 - Feature Addition (2026-02-18)
### New Features Implemented
- ✅ **Pregnancy Week Onboarding**: Auto-opens dialog on dashboard if pregnancy_week not set. Users enter week (1-40) and optional due date (auto-calculated). Also "Update Info" button always available.
- ✅ **Notification Bell**: Header shows bell icon with red unread badge (9+ for 10+). Dropdown panel shows all notifications, "Mark all read" button.
- ✅ **Bookmark System**: Bookmark button on course cards (listing & detail) and community posts. New /bookmarks page showing all saved items. Check/toggle/delete flow.
- ✅ **Smaller Hero Image**: Landing page image now max-w-sm with flex center for better proportion.

### New Backend Endpoints
- PUT /api/auth/profile - Update pregnancy_week/due_date (auto-creates notification)
- GET /api/notifications/unread-count
- PUT /api/notifications/read-all
- GET /api/bookmarks/check?content_type=X&content_id=Y
- DELETE /api/bookmarks?content_type=X&content_id=Y

### Testing Results
- Iteration 1: 32/32 tests passed (100%)
- Iteration 2: 19/19 new feature tests passed (100%)
- Total: 51/51 backend tests passing

### Still Pending (P1)
- **Google OAuth**: Awaiting user's Client ID/Secret
- **Resend Email**: Awaiting user's API key for payment confirmations/newsletter delivery

## Iteration 3 - Feature Addition (2026-02-18)
### New Features
- ✅ **Notification Triggers**: Auto-create notifications for course enrollment ("Course Enrolled!"), course completion ("🎉 Course Completed!"), and successful payment ("✅ Payment Successful!")
- ✅ **Chat Feedback**: Thumbs up/down buttons on each AI response (except initial greeting). Selected state shows filled icon with colored background. Stored in chat_feedback MongoDB collection for analysis.

### New Backend Endpoint
- POST /api/chat/feedback - Stores {message, response, feedback: "up"|"down"}

### Permanently Skipped (per user request)
- Google OAuth integration (will use JWT-only auth)
- Resend email integration (no email notifications; in-app notifications only)

