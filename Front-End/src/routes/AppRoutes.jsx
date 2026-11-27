import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import SignUpPage from "../pages/SignUpPage";
import LoginPage from "../pages/LoginPage";
import OtpPage from "../pages/OtpPage";
import BuyerDashboard from "../dashboard/buyer";
import SellerDashboard from "../dashboard/seller";
import NgoDashboard from "../dashboard/ngo";

import SellerInfoPage from "../sellersetup/SellerInfoPage";
import BusinessSetupPage from "../sellersetup/BusinessSetupPage";
import BankSetupPage from "../sellersetup/BankSetupPage";

import NgoIdentityPage from "../ngosetup/NgoIdentityPage";
import NgoContactPage from "../ngosetup/NgoContactPage";
import NgoLegalPage from "../ngosetup/NgoLegalPage";

import AdminLoginPage from "../pages/AdminLoginPage";
import AdminDashboardPage from "../pages/AdminDashboardPage";
import ProductPage from "../pages/ProductPage";

import { checkSession } from "../services/authService";

/**
 * PrivateRoute — requires valid authentication token or verified cookie session.
 */
function PrivateRoute({ children }) {
  const token = localStorage.getItem("gruhinezz_token");
  const stored = localStorage.getItem("gruhinezz_user");
  return token || stored ? children : <Navigate to="/login" replace />;
}

function VerifiedSellerRoute({ children }) {
  const token = localStorage.getItem("gruhinezz_token");
  const stored = localStorage.getItem("gruhinezz_user");
  if (!token && !stored) return <Navigate to="/login" replace />;
  return children;
}

function VerifiedNgoRoute({ children }) {
  const token = localStorage.getItem("gruhinezz_token");
  const stored = localStorage.getItem("gruhinezz_user");
  if (!token && !stored) return <Navigate to="/login" replace />;
  return children;
}

function UnverifiedSellerSetupRoute({ children }) {
  const stored = localStorage.getItem("gruhinezz_user");
  if (stored) {
    try {
      const u = JSON.parse(stored);
      // Once verified, setup pages are hidden and redirect directly to dashboard
      if (u.role === "seller" && u.isVerified) {
        return <Navigate to="/dashboard/seller" replace />;
      }
    } catch (e) {}
  }
  return children;
}

function UnverifiedNgoSetupRoute({ children }) {
  const stored = localStorage.getItem("gruhinezz_user");
  if (stored) {
    try {
      const u = JSON.parse(stored);
      // Once verified, setup pages are hidden and redirect directly to dashboard
      if (u.role === "ngo" && u.isVerified) {
        return <Navigate to="/dashboard/ngo" replace />;
      }
    } catch (e) {}
  }
  return children;
}

function AdminPrivateRoute({ children }) {
  const adminToken = localStorage.getItem("gruhinezz_admin_token");
  return adminToken ? children : <Navigate to="/admin" replace />;
}

function AdminLoginRoute() {
  const adminToken = localStorage.getItem("gruhinezz_admin_token");
  return adminToken ? <Navigate to="/admin/dashboard" replace /> : <AdminLoginPage />;
}

export default function AppRoutes() {
  const navigate = useNavigate();
  const [checkingSession, setCheckingSession] = useState(true);
  const [verifiedUser, setVerifiedUser] = useState(null);

  useEffect(() => {
    function handleAuthChange() {
      const token = localStorage.getItem("gruhinezz_token");
      if (!token) {
        setVerifiedUser(null);
      }
    }
    window.addEventListener("storage", handleAuthChange);
    window.addEventListener("gruhinezz_auth_change", handleAuthChange);

    async function verifyCookieSession() {
      const existingToken = localStorage.getItem("gruhinezz_token");
      const existingUser = localStorage.getItem("gruhinezz_user");

      if (existingToken && existingToken !== "cookie-verified-token" && existingUser) {
        try {
          const u = JSON.parse(existingUser);
          setVerifiedUser(u);
        } catch (e) {}
        setCheckingSession(false);
        return;
      }

      try {
        const sessionData = await checkSession();
        if (sessionData && sessionData.authenticated && sessionData.isVerified) {
          setVerifiedUser(sessionData.user);
          localStorage.setItem("gruhinezz_user", JSON.stringify(sessionData.user));
          if (!localStorage.getItem("gruhinezz_token")) {
            localStorage.setItem("gruhinezz_token", "cookie-verified-token");
          }
        } else {
          setVerifiedUser(null);
        }
      } catch (err) {
        console.warn("Session check failed:", err.message);
        setVerifiedUser(null);
      } finally {
        setCheckingSession(false);
      }
    }

    verifyCookieSession();

    return () => {
      window.removeEventListener("storage", handleAuthChange);
      window.removeEventListener("gruhinezz_auth_change", handleAuthChange);
    };
  }, []);

  function getRoleDashboardPath() {
    const stored = localStorage.getItem("gruhinezz_user");
    if (!stored && !verifiedUser) return "/login";
    try {
      const user = verifiedUser || JSON.parse(stored);
      if (user.role === "buyer") {
        return "/dashboard/buyer";
      }
      if (user.role === "seller") {
        return "/dashboard/seller";
      }
      if (user.role === "ngo") {
        return "/dashboard/ngo";
      }
      return `/dashboard/${user.role}`;
    } catch {
      return "/login";
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#efe5e5] text-[#48154c] font-medium">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#48154c] border-t-transparent rounded-full animate-spin"></div>
          <p>Loading GruhinEzz...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          verifiedUser && localStorage.getItem("gruhinezz_token") ? (
            <Navigate to={getRoleDashboardPath()} replace />
          ) : (
            <Navigate to="/signup" replace />
          )
        }
      />
      <Route
        path="/signup"
        element={
          verifiedUser && localStorage.getItem("gruhinezz_token") ? (
            <Navigate to={getRoleDashboardPath()} replace />
          ) : (
            <SignUpPage />
          )
        }
      />
      <Route
        path="/login"
        element={
          verifiedUser && localStorage.getItem("gruhinezz_token") ? (
            <Navigate to={getRoleDashboardPath()} replace />
          ) : (
            <LoginPage />
          )
        }
      />
      <Route path="/verify-otp" element={<OtpPage />} />

      <Route
        path="/dashboard"
        element={<Navigate to={getRoleDashboardPath()} replace />}
      />

      {/* Protected dashboards */}
      <Route
        path="/dashboard/buyer"
        element={
          <PrivateRoute>
            <BuyerDashboard />
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/seller"
        element={
          <PrivateRoute>
            <VerifiedSellerRoute>
              <SellerDashboard initialTab="overview" />
            </VerifiedSellerRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/seller/products"
        element={
          <PrivateRoute>
            <VerifiedSellerRoute>
              <SellerDashboard initialTab="products" />
            </VerifiedSellerRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/seller/orders"
        element={
          <PrivateRoute>
            <VerifiedSellerRoute>
              <SellerDashboard initialTab="orders" />
            </VerifiedSellerRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/seller/earnings"
        element={
          <PrivateRoute>
            <VerifiedSellerRoute>
              <SellerDashboard initialTab="earnings" />
            </VerifiedSellerRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/dashboard/seller/settings"
        element={
          <PrivateRoute>
            <VerifiedSellerRoute>
              <SellerDashboard initialTab="settings" />
            </VerifiedSellerRoute>
          </PrivateRoute>
        }
      />
      <Route path="/seller/products" element={<Navigate to="/dashboard/seller/products" replace />} />
      <Route path="/seller/orders" element={<Navigate to="/dashboard/seller/orders" replace />} />
      <Route path="/seller/earnings" element={<Navigate to="/dashboard/seller/earnings" replace />} />
      <Route path="/seller/settings" element={<Navigate to="/dashboard/seller/settings" replace />} />
      <Route
        path="/dashboard/ngo"
        element={
          <PrivateRoute>
            <VerifiedNgoRoute>
              <NgoDashboard />
            </VerifiedNgoRoute>
          </PrivateRoute>
        }
      />

      {/* Seller Setup Routes */}
      <Route
        path="/seller/setup/info"
        element={
          <PrivateRoute>
            <UnverifiedSellerSetupRoute>
              <SellerInfoPage />
            </UnverifiedSellerSetupRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/seller/setup/business"
        element={
          <PrivateRoute>
            <UnverifiedSellerSetupRoute>
              <BusinessSetupPage />
            </UnverifiedSellerSetupRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/seller/setup/bank"
        element={
          <PrivateRoute>
            <UnverifiedSellerSetupRoute>
              <BankSetupPage />
            </UnverifiedSellerSetupRoute>
          </PrivateRoute>
        }
      />

      {/* NGO Setup Routes */}
      <Route
        path="/ngo/setup/identity"
        element={
          <PrivateRoute>
            <UnverifiedNgoSetupRoute>
              <NgoIdentityPage />
            </UnverifiedNgoSetupRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/ngo/setup/contact"
        element={
          <PrivateRoute>
            <UnverifiedNgoSetupRoute>
              <NgoContactPage />
            </UnverifiedNgoSetupRoute>
          </PrivateRoute>
        }
      />
      <Route
        path="/ngo/setup/legal"
        element={
          <PrivateRoute>
            <UnverifiedNgoSetupRoute>
              <NgoLegalPage />
            </UnverifiedNgoSetupRoute>
          </PrivateRoute>
        }
      />

      {/* Admin Routes — Isolated directly at /admin */}
      <Route path="/admin" element={<AdminLoginRoute />} />
      <Route path="/admin/login" element={<Navigate to="/admin" replace />} />
      <Route
        path="/admin/dashboard"
        element={
          <AdminPrivateRoute>
            <AdminDashboardPage />
          </AdminPrivateRoute>
        }
      />

      {/* Product Views — Product Page */}
      <Route path="/product/:id" element={<ProductPage />} />
      <Route path="/products/:id" element={<ProductPage />} />

      <Route path="*" element={<Navigate to="/signup" replace />} />
    </Routes>
  );
}
