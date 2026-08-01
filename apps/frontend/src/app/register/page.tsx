import { Suspense } from "react";
import { AuthForm } from "@/features/auth/auth-form";

export default function RegisterPage() {
  return <main className="auth-page"><Suspense fallback={<div className="auth-card"><h1>...</h1></div>}><AuthForm mode="register" /></Suspense></main>;
}
