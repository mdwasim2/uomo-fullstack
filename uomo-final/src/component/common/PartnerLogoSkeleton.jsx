import React from "react";

const skeletonWidths = ["w-[62%]", "w-[74%]", "w-[68%]", "w-[78%]"];

const PartnerLogoSkeleton = ({ index = 0 }) => {
  const widthClass = skeletonWidths[index % skeletonWidths.length];

  return (
    <div className="flex min-h-[70px] items-center justify-center rounded">
      <div className="flex w-full flex-col items-center gap-3">
        <div className="h-[42px] w-full max-w-[120px] animate-pulse rounded bg-[#efefef]" />
        <div
          className={`h-[10px] animate-pulse rounded bg-[#f4f4f4] ${widthClass}`}
        />
      </div>
    </div>
  );
};

export default PartnerLogoSkeleton;
