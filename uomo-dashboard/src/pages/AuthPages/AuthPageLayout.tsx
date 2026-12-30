import React from "react";
import GridShape from "../../components/common/GridShape";
import { Link } from "react-router";
import ThemeTogglerTwo from "../../components/common/ThemeTogglerTwo";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative z-1 overflow-hidden bg-[linear-gradient(180deg,#fff7ed_0%,#ffffff_34%,#fff1f2_100%)] p-4 dark:bg-gray-900 sm:p-0">
      <div className="relative flex min-h-screen w-full flex-col justify-center lg:flex-row dark:bg-gray-900 sm:p-0">
        {children}
        <div className="relative hidden h-screen w-full overflow-hidden lg:grid lg:w-1/2 lg:items-center bg-[radial-gradient(circle_at_top,#7c2d12_0%,#431407_45%,#111827_100%)] dark:bg-white/5">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(251,191,36,0.18),transparent_40%,rgba(249,115,22,0.14)_100%)]" />
          <div className="relative z-1 flex items-center justify-center px-10">
            <GridShape />
            <div className="flex max-w-md flex-col items-start rounded-[32px] border border-white/10 bg-white/8 p-10 backdrop-blur-sm">
              <Link to="/" className="mb-8 inline-flex items-center gap-4">
                <img
                  src="/images/logo/logo.png"
                  alt="Uomo logo"
                  className="max-h-16 w-auto object-contain rounded-2xl bg-white/95 p-2 shadow-lg"
                />
                <div>
                  <div className="text-sm uppercase tracking-[0.32em] text-orange-200/80">
                    Uomo Admin
                  </div>
                  <div className="text-2xl font-semibold text-white">
                    Commerce Control Center
                  </div>
                </div>
              </Link>
              <h2 className="max-w-sm text-4xl font-semibold leading-tight text-white">
                Manage products, merchants, orders, and campaigns from one
                place.
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-6 text-orange-50/75">
                Sign in to monitor storefront operations, approve merchants, and
                keep your dashboard synchronized with live business activity.
              </p>
              <div className="mt-8 grid w-full grid-cols-2 gap-4 text-left">
                <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                  <div className="text-2xl font-semibold text-white">24/7</div>
                  <div className="mt-1 text-xs uppercase tracking-[0.25em] text-orange-100/60">
                    Monitoring
                  </div>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/10 p-4">
                  <div className="text-2xl font-semibold text-white">Live</div>
                  <div className="mt-1 text-xs uppercase tracking-[0.25em] text-orange-100/60">
                    Decisions
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="fixed z-50 hidden bottom-6 right-6 sm:block">
          <ThemeTogglerTwo />
        </div>
      </div>
    </div>
  );
}
