import { createBrowserRouter, Navigate } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout.jsx';
import AdminLayout from '../components/layout/AdminLayout.jsx';
import ProtectedRoute from '../components/layout/ProtectedRoute.jsx';

import HomePage from '../features/home/pages/HomePage.jsx';
import ServicesPage from '../features/services/pages/ServicesPage.jsx';
import ServiceDetailPage from '../features/services/pages/ServiceDetailPage.jsx';
import MyWorksPage from '../features/my-works/pages/MyWorksPage.jsx';
import ReviewsPage from '../features/reviews/pages/ReviewsPage.jsx';
import ContactPage from '../features/inquiries/pages/ContactPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';

import AdminLoginPage from '../features/admin/pages/AdminLoginPage.jsx';
import AdminRegisterPage from '../features/admin/pages/AdminRegisterPage.jsx';
import AdminDashboardPage from '../features/admin/pages/AdminDashboardPage.jsx';
import AdminBusinessPage from '../features/admin/pages/AdminBusinessPage.jsx';
import AdminServicesPage from '../features/admin/pages/AdminServicesPage.jsx';
import AdminServiceFormPage from '../features/admin/pages/AdminServiceFormPage.jsx';
import AdminWorksPage from '../features/admin/pages/AdminWorksPage.jsx';
import AdminReviewsPage from '../features/admin/pages/AdminReviewsPage.jsx';
import AdminInquiriesPage from '../features/admin/pages/AdminInquiriesPage.jsx';
import AdminInquiryDetailPage from '../features/admin/pages/AdminInquiryDetailPage.jsx';
import AdminChatPage from '../features/chat/pages/AdminChatPage.jsx';

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/services', element: <ServicesPage /> },
      { path: '/services/:id', element: <ServiceDetailPage /> },
      { path: '/my-works', element: <MyWorksPage /> },
      { path: '/reviews', element: <ReviewsPage /> },
      { path: '/contact', element: <ContactPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: '/admin/login',
    element: <AdminLoginPage />,
  },
  {
    path: '/admin/register',
    element: <AdminRegisterPage />,
  },
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: 'dashboard', element: <AdminDashboardPage /> },
      { path: 'business', element: <AdminBusinessPage /> },
      { path: 'services', element: <AdminServicesPage /> },
      { path: 'services/create', element: <AdminServiceFormPage /> },
      { path: 'services/edit/:id', element: <AdminServiceFormPage /> },
      { path: 'my-works', element: <AdminWorksPage /> },
      { path: 'reviews', element: <AdminReviewsPage /> },
      { path: 'inquiries', element: <AdminInquiriesPage /> },
      { path: 'inquiries/:id', element: <AdminInquiryDetailPage /> },
      { path: 'chat', element: <AdminChatPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
