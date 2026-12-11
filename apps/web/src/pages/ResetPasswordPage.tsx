"use client";

import { useNavigate } from "react-router-dom";
import { ResetPasswordForm } from "../components/auth/ResetPasswordForm";

export function ResetPasswordPage() {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <ResetPasswordForm onSuccess={handleSuccess} />
    </div>
  );
}
