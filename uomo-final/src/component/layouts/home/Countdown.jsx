"use client";

import Button from "@/component/common/Button";
import Container from "@/component/common/Container";
import countdownBg from "@/assets/images/countdownBg.png";
import Images from "@/component/common/Images";
import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import ReactCountdown, { zeroPad } from "react-countdown";
import useAllSpringCollections from "@/coustomHook/useAllSpringCollections";

const CountdownSkeletonBlock = ({ className = "" }) => {
  return (
    <div
      className={`relative overflow-hidden rounded-sm bg-slate-200 ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/80 to-transparent animate-[shimmer_1.8s_infinite]" />
    </div>
  );
};

const CountdownSkeleton = () => {
  return (
    <section className="lg:mt-25 mt-13">
      <div className="lg:pt-52.25 pt-18.5 pb-9 lg:mx-15 bg-[linear-gradient(135deg,#f3efe8_0%,#e8ddd0_50%,#f6f2eb_100%)]">
        <Container>
          <div className="lg:mb-30 mb-6.25">
            <div className="flex items-center gap-3.25">
              <CountdownSkeletonBlock className="w-10 h-0.5 rounded-full bg-red-200" />
              <CountdownSkeletonBlock className="h-4 w-32 bg-red-100" />
            </div>
            <div className="pt-2.25 pb-2.75 space-y-3">
              <CountdownSkeletonBlock className="h-11 w-44 sm:w-56 lg:w-72" />
              <CountdownSkeletonBlock className="h-11 w-36 sm:w-44 lg:w-56" />
            </div>
            <CountdownSkeletonBlock className="h-10 w-32" />
          </div>

          <div className="flex gap-5 flex-wrap">
            {Array.from({ length: 4 }).map((_, index) => (
              <React.Fragment key={index}>
                <div className="space-y-2">
                  <CountdownSkeletonBlock className="h-8 w-10 lg:w-14" />
                  <CountdownSkeletonBlock className="h-4 w-12 lg:w-14" />
                </div>
                {index < 3 && (
                  <CountdownSkeletonBlock className="h-8 w-3 self-start mt-0.5" />
                )}
              </React.Fragment>
            ))}
          </div>
        </Container>
      </div>
    </section>
  );
};

const Countdown = ({ initialData }) => {
  const { data: springCollectionsData, isLoading: springCollectionsLoading } =
    useAllSpringCollections(initialData);

  const countdownData = useMemo(() => {
    const firstItem = Array.isArray(springCollectionsData)
      ? springCollectionsData[0]
      : null;

    if (firstItem) {
      return {
        label: firstItem?.label || "DEAL OF THE WEEK",
        title: firstItem?.title || "Spring",
        subtitle: firstItem?.subtitle || "Collection",
        buttonText: firstItem?.buttonText || "SHOP NOW",
        buttonLink: firstItem?.buttonLink || "/shop",
        bgImage: firstItem?.bgImage || countdownBg,
        endDate: firstItem?.countdownEndDate || "2027-03-30T00:00:00",
      };
    }

    return {
      label: "DEAL OF THE WEEK",
      title: "Spring",
      subtitle: "Collection",
      buttonText: "SHOP NOW",
      buttonLink: "/shop",
      bgImage: countdownBg,
      endDate: "2027-03-30T00:00:00",
    };
  }, [springCollectionsData]);

  if (springCollectionsLoading) {
    return <CountdownSkeleton />;
  }

  return (
    <>
      <section className="lg:mt-25 mt-13">
        <div className="relative overflow-hidden lg:pt-52.25 pt-18.5 pb-9 lg:mx-15">
          <Images
            imgSrc={countdownData.bgImage}
            imgAlt=""
            sizes="100vw"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <Container className="relative">
            <div className="lg:mb-30 mb-6.25">
              <div className="flex items-center gap-3.25">
                <div className="w-10 h-0.5 bg-second-red"></div>
                <p className="texts_14_medium text-second-red">
                  {countdownData.label}
                </p>
              </div>
              <h2 className="head_70_regular font-medium text-[30px] text-head pt-2.25 pb-2.75 w-44 lg:w-full ">
                <span className="head_70_bold font-bold text-[30px] text-head">
                  {countdownData.title}
                </span>{" "}
                {countdownData.subtitle}
              </h2>
              <Link to={countdownData.buttonLink}>
                <Button
                  className={"hover:after:w-12.5"}
                  btnText={countdownData.buttonText}
                />
              </Link>
            </div>

            {/* Countdown Part Start */}
            <ReactCountdown
              date={new Date(countdownData.endDate)}
              renderer={({ days, hours, minutes, seconds, completed }) =>
                completed ? null : (
                <div className="flex gap-5">
                  <div>
                    <p className="font-jost font-normal lg:text-[30px] text-[18px] text-head leading-7.5">
                      {zeroPad(days)}
                    </p>
                    <span className="font-jost font-bold lg:text-base text-[14px] text-second leading-7.5">
                      DAYS
                    </span>
                  </div>
                  <div>
                    <span className="font-jost font-normal lg:text-[30px] text-[18px] text-head leading-7.5">
                      :
                    </span>
                  </div>
                  <div>
                    <p className="font-jost font-normal lg:text-[30px] text-[18px] text-head leading-7.5">
                      {zeroPad(hours)}
                    </p>
                    <span className="font-jost font-bold lg:text-base text-[14px] text-second leading-7.5">
                      HOURS
                    </span>
                  </div>
                  <div>
                    <span className="font-jost font-normal lg:text-[30px] text-[18px] text-head leading-7.5">
                      :
                    </span>
                  </div>
                  <div>
                    <p className="font-jost font-normal lg:text-[30px] text-[18px] text-head leading-7.5">
                      {zeroPad(minutes)}
                    </p>
                    <span className="font-jost font-bold lg:text-base text-[14px] text-second leading-7.5">
                      MINS
                    </span>
                  </div>
                  <div>
                    <span className="font-jost font-normal text-[30px] text-head leading-7.5">
                      :
                    </span>
                  </div>
                  <div>
                    <p className="font-jost font-normal lg:text-[30px] text-[18px] text-head leading-7.5">
                      {zeroPad(seconds)}
                    </p>
                    <span className="font-jost font-bold lg:text-base text-[14px] text-[#767676] leading-7.5">
                      SEC
                    </span>
                  </div>
                </div>
              )}
            />
            {/* Countdown Part End */}
          </Container>
        </div>
      </section>
    </>
  );
};

export default Countdown;
