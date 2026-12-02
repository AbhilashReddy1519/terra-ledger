/**
 * App.jsx — Root router
 *
 * Routes:
 *   /               → HomePage (editorial landing page: what, why, how)
 *   /design-system  → DesignSystemPage (Phase 2 token & component showcase)
 *   /login          → LoginPage
 *   /register       → RegisterPage
 *   /citizen        → CitizenPage   (CITIZEN | OFFICER | REGISTRAR | ADMIN)
 *   /officer        → OfficerPage   (OFFICER | REGISTRAR | ADMIN)
 *   /admin          → AdminPage     (ADMIN only)
 *   /verify         → VerifyPage    (CITIZEN | OFFICER | REGISTRAR | ADMIN)
 *   /skeleton       → SkeletonPage  (M0 demo, no auth required)
 *   *               → NotFoundPage
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';

import HomePage         from './pages/HomePage.jsx';
import DesignSystemPage from './pages/DesignSystemPage.jsx';
import LoginPage        from './pages/LoginPage.jsx';
import RegisterPage     from './pages/RegisterPage.jsx';
import CitizenPage      from './pages/CitizenPage.jsx';
import OfficerPage      from './pages/OfficerPage.jsx';
import AdminPage        from './pages/AdminPage.jsx';
import VerifyPage       from './pages/VerifyPage.jsx';
import SkeletonPage     from './pages/SkeletonPage.jsx';
import NotFoundPage     from './pages/NotFoundPage.jsx';
import ProtectedRoute   from './routes/ProtectedRoute.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/"              element={<HomePage />} />
        <Route path="/design-system" element={<DesignSystemPage />} />
        <Route path="/login"         element={<LoginPage />} />
        <Route path="/register"      element={<RegisterPage />} />
        <Route path="/skeleton"      element={<SkeletonPage />} />

        {/* Protected – role-gated */}
        <Route
          path="/citizen"
          element={
            <ProtectedRoute allowedRoles={['CITIZEN', 'OFFICER', 'REGISTRAR', 'ADMIN']}>
              <CitizenPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/officer"
          element={
            <ProtectedRoute allowedRoles={['OFFICER', 'REGISTRAR', 'ADMIN']}>
              <OfficerPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/verify"
          element={
            <ProtectedRoute allowedRoles={['CITIZEN', 'OFFICER', 'REGISTRAR', 'ADMIN']}>
              <VerifyPage />
            </ProtectedRoute>
          }
        />

        {/* 404 */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}
