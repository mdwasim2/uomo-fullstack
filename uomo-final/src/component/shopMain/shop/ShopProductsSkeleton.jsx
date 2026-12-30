import React from "react";

const ShopProductsSkeleton = ({ count = 8 }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 md:gap-6 lg:gap-7.5 px-4 sm:px-0">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="w-full rounded-sm border border-gray-100 bg-white p-2 sm:p-3 shadow-[0_4px_16px_rgba(15,23,42,0.08)]"
        >
          <div className="relative overflow-hidden rounded-sm bg-slate-100 aspect-[3/4]">
            <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.6s_infinite]" />
          </div>

          <div className="mt-3.5 space-y-2.5">
            <div className="h-3 w-20 rounded bg-slate-200 relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.6s_infinite]" />
            </div>
            <div className="h-4 w-full rounded bg-slate-200 relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.6s_infinite]" />
            </div>
            <div className="h-4 w-2/3 rounded bg-slate-200 relative overflow-hidden">
              <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.6s_infinite]" />
            </div>
            <div className="pt-1 flex items-center gap-2">
              <div className="h-4 w-14 rounded bg-slate-200 relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.6s_infinite]" />
              </div>
              <div className="h-4 w-20 rounded bg-slate-200 relative overflow-hidden">
                <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.6s_infinite]" />
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ShopProductsSkeleton;
