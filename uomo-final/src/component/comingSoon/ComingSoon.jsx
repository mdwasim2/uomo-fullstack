"use client";

import dynamic from "next/dynamic";
import NewsletterForm from "@/component/common/NewsletterForm";

// Client-only: the remaining time differs between server and browser
const Countdown = dynamic(() => import("react-countdown"), { ssr: false });

// Set NEXT_PUBLIC_LAUNCH_DATE (ISO date) to show the countdown
const launchDate = Date.parse(process.env.NEXT_PUBLIC_LAUNCH_DATE || "");

const ComingSoon = () => (
  <div className="relative w-full max-w-[640px] py-20 text-center text-head">
    <h1 className="text-[44px] font-bold leading-none lg:text-[80px]">
      Coming soon
    </h1>
    <p className="py-6 texts_16_regular">
      Something new is on the way. Leave your email to hear first.
    </p>
    {Number.isFinite(launchDate) && (
      <Countdown
        date={launchDate}
        renderer={({ days, hours, minutes, seconds, completed }) =>
          completed ? null : (
            <div className="flex justify-center gap-8 pb-8">
              {Object.entries({ days, hours, minutes, seconds }).map(
                ([unit, value]) => (
                  <p key={unit}>
                    <span className="block head_35_bold tabular-nums">
                      {String(value).padStart(2, "0")}
                    </span>
                    <span className="texts_14_regular capitalize">{unit}</span>
                  </p>
                ),
              )}
            </div>
          )
        }
      />
    )}
    <div className="mx-auto max-w-[520px]">
      <NewsletterForm source="coming-soon" />
    </div>
  </div>
);

export default ComingSoon;
