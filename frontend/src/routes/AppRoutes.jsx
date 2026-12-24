import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import DynamicFavicon from '../DynamicFavicon' // ✅ 1. Ithu add pannunga
import PublicLayout from '../layouts/PublicLayout'
import UserLayout from '../layouts/UserLayout'
import AdminLayout from '../layouts/AdminLayout'
import ProtectedRoute from './ProtectedRoute'
import AdminRoute from './AdminRoute'
import PublicRoute from './PublicRoute'

// Keep landing page eager for fast initial load
import Home from '../pages/public/Home'

// Lazy-loaded public & secondary pages
const Terms = lazy(() => import('../pages/public/Terms'))

// Lazy-loaded auth pages
const Login = lazy(() => import('../pages/auth/Login'))
const Register = lazy(() => import('../pages/auth/Register'))

// Lazy-loaded user pages
const Dashboard = lazy(() => import('../pages/user/Dashboard'))
const Templates = lazy(() => import('../pages/user/Templates'))
const WebsiteForm = lazy(() => import('../pages/user/WebsiteForm'))
const MyWebsite = lazy(() => import('../pages/user/MyWebsite'))
const Payments = lazy(() => import('../pages/user/Payments'))
const Profile = lazy(() => import('../pages/user/Profile'))
const Checkout = lazy(() => import('../pages/user/Checkout'))

// Lazy-loaded admin pages
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'))
const ManageUsers = lazy(() => import('../pages/admin/ManageUsers'))
const ManageCategories = lazy(() => import('../pages/admin/ManageCategories'))
const ManageTemplates = lazy(() => import('../pages/admin/ManageTemplates'))
const ManagePricing = lazy(() => import('../pages/admin/ManagePricing'))
const ManageWebsites = lazy(() => import('../pages/admin/ManageWebsites'))
const ManagePayments = lazy(() => import('../pages/admin/ManagePayments'))
const AdminSettings = lazy(() => import('../pages/admin/AdminSettings'))
const ManageEnquiries = lazy(() => import('../pages/admin/ManageEnquiries'))

// Lazy-loaded generated website
const GeneratedWebsite = lazy(() => import('../pages/generated/GeneratedWebsite'))

function RouteFallback() {
  return (
    <div className="d-flex justify-content-center align-items-center min-vh-50 py-5">
      <div className="spinner-border text-primary" role="status" aria-label="Loading">
        <span className="visually-hidden">Loading...</span>
      </div>
    </div>
  )
}

export default function AppRoutes() {
  return (
    <>
      <DynamicFavicon /> {/* ✅ 2. Ithu inga render pannunga */}

      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/terms/:slug" element={<Terms />} />
          </Route>

          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<UserLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/dashboard/templates" element={<Templates />} />
              <Route path="/dashboard/website-form" element={<WebsiteForm />} />
              <Route path="/dashboard/my-website" element={<MyWebsite />} />
              <Route path="/dashboard/payments" element={<Payments />} />
              <Route path="/dashboard/profile" element={<Profile />} />
              <Route path="/dashboard/checkout" element={<Checkout />} />
            </Route>
          </Route>

          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/users" element={<ManageUsers />} />
              <Route path="/admin/categories" element={<ManageCategories />} />
              <Route path="/admin/templates" element={<ManageTemplates />} />
              <Route path="/admin/pricing" element={<ManagePricing />} />
              <Route path="/admin/websites" element={<ManageWebsites />} />
              <Route path="/admin/payments" element={<ManagePayments />} />
              <Route path="/admin/settings" element={<AdminSettings />} />
              <Route path="/admin/enquiries" element={<ManageEnquiries />} />
            </Route>
          </Route>

          <Route path="/site/:websiteId" element={<GeneratedWebsite />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  )
}