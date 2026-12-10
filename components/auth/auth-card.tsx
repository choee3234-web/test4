import Image from "next/image";
import Link from "next/link";

function GoogleLogoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.88-3.02c-1.07.72-2.44 1.15-4.05 1.15-3.12 0-5.76-2.11-6.7-4.95H1.29v3.11A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.27A7.2 7.2 0 0 1 4.92 12c0-.79.14-1.56.38-2.27V6.62H1.29A12 12 0 0 0 0 12c0 1.93.46 3.76 1.29 5.38l4.01-3.11Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.62l4.01 3.11c.94-2.84 3.58-4.96 6.7-4.96Z"
      />
    </svg>
  );
}

/**
 * Shared Google-only authentication card with INU `Mascot.jpg` at the top,
 * styled consistently with the Stone/Charcoal main page aesthetic.
 * Auth submission logic is intentionally omitted (UI design only).
 */
export function AuthCard({
  titleId = "login-modal-title",
  onClose,
  backHref,
}: {
  readonly titleId?: string;
  readonly onClose?: () => void;
  readonly backHref?: string;
}) {
  return (
    <div className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-stone-200/90 bg-white p-6 shadow-[0_12px_32px_rgba(0,0,0,0.08)]">
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="로그인 창 닫기"
          className="absolute top-4 right-4 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-stone-200 bg-white text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path
              d="M4 4L12 12M12 4L4 12"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}

      {/* Top Mascot & Heading */}
      <div className="flex flex-col items-center text-center">
        <div className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white p-1.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <Image
            src="/Mascot.jpg"
            alt="INU 마스코트"
            width={112}
            height={112}
            priority
            className="h-24 w-24 rounded-xl object-contain"
          />
        </div>

        <span className="mt-3.5 inline-flex items-center gap-1.5 rounded border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-stone-700">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
          INU 교과목
        </span>

        <h1
          id={titleId}
          className="mt-2 text-lg font-bold tracking-tight text-stone-950"
        >
          Google 로그인
        </h1>
        <p className="mt-1 text-xs leading-relaxed text-stone-500">
          별도의 회원가입 없이 Google 계정으로
          <br />
          바로 로그인하여 이용하실 수 있습니다.
        </p>
      </div>

      {/* Inner tinted Stone action box */}
      <div className="mt-5 rounded-xl border border-stone-200/70 bg-stone-50 p-4">
        <button
          type="button"
          className="flex w-full items-center justify-center gap-2.5 rounded-lg bg-[#1c1917] px-4 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-stone-800"
        >
          <GoogleLogoIcon />
          Google로 계속하기
        </button>
        <p className="mt-2.5 text-center text-[11px] text-stone-400">
          로그인 및 회원가입 통합 인증 · Google 계정 전용
        </p>
      </div>

      {/* Footer action */}
      {(onClose || backHref) && (
        <div className="mt-4 flex justify-center border-t border-stone-100 pt-3.5">
          {onClose ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-stone-200 bg-white px-4 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-50 hover:text-stone-900"
            >
              닫기
            </button>
          ) : (
            backHref && (
              <Link
                href={backHref}
                className="rounded-md border border-stone-200 bg-white px-4 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:bg-stone-50 hover:text-stone-900"
              >
                ← 메인 페이지로 돌아가기
              </Link>
            )
          )}
        </div>
      )}
    </div>
  );
}
