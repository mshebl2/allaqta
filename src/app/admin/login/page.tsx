"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "بيانات الدخول غير صحيحة");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("تعذر الاتصال بالخادم، يرجى المحاولة مرة أخرى.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface-secondary flex flex-col">
      {/* Top Navy Strip */}
      <div className="bg-primary text-on-primary border-b border-primary-dark">
        <div className="max-w-[1280px] mx-auto px-6 h-12 flex items-center justify-between text-label-sm">
          <span className="font-label">لوحة تحكم اللقطة | AL-LAQTA Admin</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-primary-soft hover:text-on-primary transition-colors"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              arrow_forward
            </span>
            <span>العودة للموقع الرئيسي</span>
          </Link>
        </div>
      </div>

      {/* Centered Login Card */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-surface border border-border rounded-md p-8 flex flex-col gap-6">
          <div className="flex flex-col items-center text-center gap-3 pb-5 border-b border-border">
            <img
              src="/images/logo.png"
              alt="شعار اللقطة"
              className="h-12 w-auto object-contain"
            />
            <div>
              <h1 className="font-headline text-headline-sm text-primary">
                تسجيل الدخول للوحة التحكم
              </h1>
              <p className="font-body text-body-sm text-on-surface-secondary mt-1">
                إدارة طلبات عروض الأسعار والخدمات ومعرض الأعمال والمدونة
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-primary">
                اسم المستخدم أو البريد الإلكتروني
              </span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute right-3 text-on-surface-secondary text-title-lg pointer-events-none"
                  aria-hidden="true"
                >
                  person
                </span>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  autoComplete="username"
                  className="w-full rounded bg-surface-secondary border border-border pr-10 pl-3.5 py-2.5 text-body-md text-on-surface focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-primary">كلمة المرور</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined absolute right-3 text-on-surface-secondary text-title-lg pointer-events-none"
                  aria-hidden="true"
                >
                  lock
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  className="w-full rounded bg-surface-secondary border border-border pr-10 pl-3.5 py-2.5 text-body-md text-on-surface focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary"
                />
              </div>
            </label>

            {error && (
              <div className="bg-error-soft border border-error text-error rounded p-3 text-body-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-1 w-full bg-accent hover:bg-accent-hover disabled:opacity-60 text-on-accent py-3 rounded font-label text-label-lg transition-colors"
            >
              {loading ? "جاري التحقق..." : "دخول إلى لوحة التحكم"}
            </button>
          </form>

          <p className="text-center font-body text-label-sm text-on-surface-secondary pt-2 border-t border-border">
            نظام إدارة محتوى وطلبات شركة اللقطة — جدة
          </p>
        </div>
      </div>
    </div>
  );
}
