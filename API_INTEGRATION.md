# API Integration Contract (Live Render Backend)

**Backend Base URL:** `https://paaru-saree-pre-pleating-backend.onrender.com`  
**Swagger Docs:** `https://paaru-saree-pre-pleating-backend.onrender.com/api-docs`  
**Central Axios Client:** `src/services/api.js` (configured via `VITE_API_BASE_URL`)

## Integrated Endpoints

### Authentication & Admin
- `POST /api/admin/register` — `registerAdmin()` (`src/features/admin/pages/AdminRegisterPage.jsx`, restricted setup route `/admin/register`)
- `POST /api/admin/login` — `loginAdmin()` (`src/features/admin/pages/AdminLoginPage.jsx`)
- `GET /api/admin/profile` — `getAdminProfile()` (`src/context/AuthContext.jsx`, JWT required)

### Business Profile
- `GET /api/business` — `getBusiness()` (`BusinessContext.jsx`, `Navbar`, `Footer`, `HomePage`, `ContactPage`)
- `POST /api/business` — `createBusiness()` (`AdminBusinessPage.jsx`, JWT required)
- `PUT /api/business/:id` — `updateBusiness()` (`AdminBusinessPage.jsx`, JWT required)

### Services
- `GET /api/services` — `getServices()` (`HomePage`, `ServicesPage`, `ServiceDetailPage`, `InquiryForm`, `AdminServicesPage`, `AdminDashboardPage`)
- `POST /api/services` — `createService()` (`AdminServiceFormPage.jsx`, JWT required)
- `PUT /api/services/:id` — `updateService()` (`AdminServiceFormPage.jsx`, `AdminServicesPage.jsx`, JWT required)
- `DELETE /api/services/:id` — `deleteService()` (`AdminServicesPage.jsx`, JWT required)

### My Works / Posts
- `GET /api/posts` — `getPublishedPosts()` (`HomePage`, `MyWorksPage`)
- `GET /api/posts/admin` — `getAdminPosts()` (`AdminWorksPage`, `AdminDashboardPage`, JWT required)
- `POST /api/posts` — `createPost()` (`AdminWorksPage`, `multipart/form-data` with `media` file, JWT required)
- `PUT /api/posts/:id` — `updatePost()` (`AdminWorksPage`, `multipart/form-data`, JWT required)
- `PATCH /api/posts/:id/publish` — `setPostPublished()` (`AdminWorksPage`, JWT required)
- `DELETE /api/posts/:id` — `deletePost()` (`AdminWorksPage`, JWT required)

### Inquiries & WhatsApp
- `POST /api/inquiries` — `submitInquiry()` (`InquiryForm.jsx`; opens returned `whatsapp_url` after backend confirmation)
- `GET /api/inquiries` — `getInquiries()` (`AdminInquiriesPage`, `AdminInquiryDetailPage`, `AdminDashboardPage`, JWT required)
- `PUT /api/inquiries/:id/status` — `updateInquiryStatus()` (`new` | `contacted` | `completed` | `cancelled`, JWT required)

### Reviews
- `POST /api/reviews` — `submitReview()` (`ReviewFormModal.jsx`)
- `GET /api/reviews` — `getApprovedReviews()` (`HomePage`, `ReviewsPage`)
- `GET /api/reviews/admin` — `getAdminReviews()` (`AdminReviewsPage`, `AdminDashboardPage`, JWT required)
- `PATCH /api/reviews/:id/status` — `updateReviewStatus()` (`pending` | `approved` | `rejected`, JWT required)
- `DELETE /api/reviews/:id` — `deleteReview()` (`AdminReviewsPage`, JWT required)

### Chat
- `POST /api/chat/conversations` — `startCustomerConversation()` (`CustomerChatWidget.jsx`)
- `POST /api/chat/conversations/:id/messages` — `sendCustomerMessage()` (`CustomerChatWidget.jsx`)
- `GET /api/chat/admin/conversations` — `getAdminConversations()` (`AdminChatPage`, `AdminDashboardPage`, JWT required)
- `GET /api/chat/admin/conversations/:id/messages` — `getAdminConversationMessages()` (`AdminChatPage`, JWT required)
- `POST /api/chat/admin/conversations/:id/messages` — `sendAdminReply()` (`AdminChatPage`, JWT required)
- `PATCH /api/chat/admin/conversations/:id/read` — `markConversationRead()` (`AdminChatPage`, JWT required)
- `PATCH /api/chat/admin/conversations/:id/status` — `updateConversationStatus()` (`open` | `closed`, JWT required)

### Diagnostics
- `GET /api/health` — `checkHealth()` (`AdminDashboardPage.jsx` diagnostics only)

## Authentication & Security Notes
- JWT is saved in `localStorage` under `adminToken`.
- Only protected admin endpoints pass `{ requiresAuth: true }`, ensuring public endpoints never carry an `Authorization` header.
- Passwords and tokens are never logged or displayed in the UI.
- `401`/`403` on protected calls clears the session and redirects to `/admin/login`.

## Known Backend Notes
- Business `profile_image` and service `image` are JSON URL fields in the current backend (no separate file upload endpoints exist for them).
- Public customer chat identifies customers by phone number per the backend specification and does not include a public GET messages endpoint.
