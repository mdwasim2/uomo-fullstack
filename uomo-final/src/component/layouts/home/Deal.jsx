"use client";

import { Fragment } from "react";
import ReactCountdown, { zeroPad } from "react-countdown";
import Container from "@/component/common/Container";
import Images from "@/component/common/Images";
import useHydrated from "@/coustomHook/useHydrated";
import UnderlineLink from "./UnderlineLink";

const Timer = ({ days, hours, minutes, seconds, completed }) =>
  !completed && (
    <div role="timer" className="flex gap-4 pt-8 text-head lg:gap-6">
      {[
        [days, "Days"],
        [hours, "Hours"],
        [minutes, "Mins"],
        [seconds, "Sec"],
      ].map(([value, label], index) => (
        <Fragment key={label}>
          {index > 0 && (
            <span
              aria-hidden="true"
              className="text-[20px] leading-7.5 lg:text-[30px]"
            >
              :
            </span>
          )}
          <p className="min-w-10">
            <span className="block text-[20px] tabular-nums leading-7.5 lg:text-[30px]">
              {zeroPad(value)}
            </span>
            <span className="texts_14_medium uppercase">{label}</span>
          </p>
        </Fragment>
      ))}
    </div>
  );

/** A promotion, with a countdown when it has an end date. */
const Deal = ({ settings, alts = {} }) => {
  // The time left differs between the server and the browser
  const isHydrated = useHydrated();
  const { image, eyebrow, title, subtitle, endsAt, buttonLabel, buttonUrl } =
    settings;
  if (!title && !subtitle && !image) return null;

  return (
    <section className="mt-12 lg:mt-24">
      <div className="relative flex min-h-[420px] items-end overflow-hidden bg-slide py-10 lg:mx-15 lg:min-h-[600px] lg:py-20">
        <Images
          imgSrc={image}
          imgAlt={alts[image]}
          sizes="100vw"
          className="absolute inset-0 h-full w-full object-cover"
        />
        {/* Keeps the text readable where the picture runs under it */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/75 to-transparent sm:to-60% lg:from-white/40" />
        <Container className="relative w-full">
          {eyebrow && (
            <p className="flex items-center gap-3 texts_14_medium uppercase text-second-red">
              <span className="h-0.5 w-10 bg-current" />
              {eyebrow}
            </p>
          )}
          <h2 className="pb-4 pt-2 text-[clamp(32px,4.4vw,70px)] font-medium uppercase leading-[1.15] text-head">
            <span className="font-bold">{title}</span> {subtitle}
          </h2>
          {buttonLabel && (
            <UnderlineLink to={buttonUrl}>{buttonLabel}</UnderlineLink>
          )}
          {endsAt && (
            <div className="min-h-[86px]">
              {isHydrated && (
                <ReactCountdown date={new Date(endsAt)} renderer={Timer} />
              )}
            </div>
          )}
        </Container>
      </div>
    </section>
  );
};

export default Deal;
