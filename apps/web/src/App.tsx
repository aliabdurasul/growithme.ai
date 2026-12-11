import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { ProtectedRoute } from "./components/auth/ProtectedRoute";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ResetPasswordPage } from "./pages/ResetPasswordPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ProfilePage } from "./pages/ProfilePage";
import { BusinessCreatePage } from "./pages/BusinessCreatePage";
import { BusinessSettingsPage } from "./pages/BusinessSettingsPage";
import { ProductLibraryPage } from "./pages/ProductLibraryPage";
import { ProductCreatePage } from "./pages/ProductCreatePage";
import { InstagramConnectPage } from "./pages/InstagramConnectPage";
import { InstagramCallbackPage } from "./pages/InstagramCallbackPage";

function AppWithAuth() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/auth/reset-password" element={<ResetPasswordPage />} />
        <Route
          path="/business/create"
          element={
            <ProtectedRoute>
              <BusinessCreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/business/settings"
          element={
            <ProtectedRoute>
              <BusinessSettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedRoute>
              <ProductLibraryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/products/create"
          element={
            <ProtectedRoute>
              <ProductCreatePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instagram/connect"
          element={
            <ProtectedRoute>
              <InstagramConnectPage />
            </ProtectedRoute>
          }
        />
        <Route path="/auth/instagram/callback" element={<InstagramCallbackPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route path="/" element={<DashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppWithAuth />
    </AuthProvider>
  );
}
