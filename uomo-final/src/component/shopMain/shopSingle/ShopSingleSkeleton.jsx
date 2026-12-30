import Container from "@/component/common/Container";

const SkeletonBlock = ({ className = "" }) => (
  <div
    className={`relative overflow-hidden rounded bg-[#ece9e5] ${className}`}
    aria-hidden="true"
  >
    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.6s_infinite]" />
  </div>
);

const ThumbnailStrip = () => (
  <div className="flex xl:flex-col gap-2.5 overflow-x-auto lg:overflow-visible">
    {Array.from({ length: 5 }).map((_, index) => (
      <SkeletonBlock
        key={index}
        className="min-w-[60px] w-[60px] h-[60px] sm:min-w-[70px] sm:w-[70px] sm:h-[70px] xl:w-[80px] xl:h-[80px] shrink-0 rounded-none"
      />
    ))}
  </div>
);

const InfoRows = () => (
  <div className="space-y-2 mt-8">
    <SkeletonBlock className="h-4 w-40" />
    <SkeletonBlock className="h-4 w-52" />
    <SkeletonBlock className="h-4 w-48" />
    <SkeletonBlock className="h-4 w-32" />
  </div>
);

const ShopSingleSkeleton = () => {
  return (
    <section className="relative mb-6 mt-[100px] lg:mb-25 lg:mt-[125px]">
      <Container>
        <div className="flex flex-col xl:flex-row gap-y-8 xl:gap-x-15">
          <div className="flex flex-col-reverse xl:flex-row gap-2.5">
            <ThumbnailStrip />

            <div className="w-full xl:w-[570px] relative">
              <div className="relative overflow-hidden bg-[#f5f5f5]">
                <SkeletonBlock className="h-[420px] sm:h-[520px] xl:h-[640px] rounded-none" />
                <SkeletonBlock className="absolute bottom-4 right-4 h-6 w-6 rounded sm:bottom-6 sm:right-6" />
              </div>

              <SkeletonBlock className="absolute left-2 xl:left-5 top-1/2 -translate-y-1/2 h-9 w-9 xl:h-12 xl:w-12 rounded-full" />
              <SkeletonBlock className="absolute right-2 xl:right-5 top-1/2 -translate-y-1/2 h-9 w-9 xl:h-12 xl:w-12 rounded-full" />
            </div>
          </div>

          <div className="flex-1 px-4 text-start md:px-20 lg:px-0">
            <div className="hidden xl:flex justify-between items-center mb-10">
              <SkeletonBlock className="h-4 w-56" />
              <div className="flex gap-x-6">
                <SkeletonBlock className="h-4 w-16" />
                <SkeletonBlock className="h-4 w-16" />
              </div>
            </div>

            <SkeletonBlock className="h-8 w-[70%] max-w-[360px]" />
            <SkeletonBlock className="mt-3 h-7 w-32" />

            <div className="mt-6 space-y-3 lg:pt-[2px]">
              <SkeletonBlock className="h-4 w-full max-w-[500px]" />
              <SkeletonBlock className="h-4 w-[92%] max-w-[470px]" />
              <SkeletonBlock className="h-4 w-[76%] max-w-[390px]" />
            </div>

            <div className="space-y-4 pt-4 lg:pt-6">
              <div className="flex items-center justify-between gap-x-6">
                <div className="flex items-center gap-x-3 flex-wrap">
                  <SkeletonBlock className="h-4 w-12" />
                  <SkeletonBlock className="h-7 w-9 rounded-none" />
                  <SkeletonBlock className="h-7 w-9 rounded-none" />
                  <SkeletonBlock className="h-7 w-9 rounded-none" />
                </div>
                <SkeletonBlock className="h-4 w-20" />
              </div>

              <div className="flex items-center gap-x-3 flex-wrap">
                <SkeletonBlock className="h-4 w-11" />
                <SkeletonBlock className="h-4 w-4 rounded-full" />
                <SkeletonBlock className="h-4 w-4 rounded-full" />
                <SkeletonBlock className="h-4 w-4 rounded-full" />
                <SkeletonBlock className="h-4 w-4 rounded-full" />
              </div>

              <SkeletonBlock className="h-4 w-36" />
            </div>

            <div className="flex items-center gap-x-2.5 lg:gap-x-5 my-6 lg:my-8">
              <SkeletonBlock className="w-[100px] lg:w-[125px] h-12 lg:h-[60px]" />
              <SkeletonBlock className="h-12 lg:h-[60px] w-[210px] lg:w-[280px]" />
            </div>

            <div className="flex gap-x-8 lg:pb-8">
              <SkeletonBlock className="h-4 w-32" />
              <SkeletonBlock className="h-4 w-20" />
            </div>

            <InfoRows />
          </div>
        </div>

        <div className="mt-10 border-t border-[#ece8e3] pt-7 lg:mt-16 lg:pt-10">
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center sm:gap-x-10 xl:gap-x-19">
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-4 w-44" />
            <SkeletonBlock className="h-4 w-24" />
          </div>

          <div className="mt-8 px-4 md:px-20 xl:px-60">
            <SkeletonBlock className="h-5 w-28" />
            <div className="mt-6 space-y-3">
              <SkeletonBlock className="h-4 w-full" />
              <SkeletonBlock className="h-4 w-[94%]" />
              <SkeletonBlock className="h-4 w-[86%]" />
            </div>

            <div className="mt-10 flex flex-col gap-y-8 md:flex-row md:gap-x-20 xl:gap-x-37.5">
              <div>
                <SkeletonBlock className="h-5 w-36" />
                <div className="mt-6 space-y-4 lg:mt-10">
                  <SkeletonBlock className="h-4 w-40" />
                  <SkeletonBlock className="h-4 w-44" />
                  <SkeletonBlock className="h-4 w-48" />
                </div>
              </div>

              <div>
                <SkeletonBlock className="h-5 w-28" />
                <div className="mt-6 space-y-4 lg:mt-10">
                  <SkeletonBlock className="h-4 w-32" />
                  <SkeletonBlock className="h-4 w-36" />
                  <SkeletonBlock className="h-4 w-[136px]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default ShopSingleSkeleton;
