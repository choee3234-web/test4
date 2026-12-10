import { AuthCard } from "@/components/auth/auth-card";

export default function AuthPage() {
  return (
    <div className="min-h-dvh bg-white p-3">
      <main
        aria-label="로그인 페이지"
        className="flex min-h-[calc(100dvh-24px)] items-center justify-center rounded-2xl border border-stone-200/80 bg-[#f7f7f6] p-4 sm:p-6"
      >
        <AuthCard titleId="auth-page-title" backHref="/" />
      </main>
    </div>
  );
}
