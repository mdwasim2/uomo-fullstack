"use client";

import { Link } from "react-router-dom";
import defaultLogo from "@/assets/images/navicon.png";
import Images from "@/component/common/Images";
import { useSettings } from "@/lib/settingsContext";

/** The uploaded logo, the drawn Uomo one, or the store's name in type. */
const Logo = ({ onClick }) => {
  const { name, logoUrl } = useSettings().store;
  const image = logoUrl || (name === "Uomo" ? defaultLogo : "");

  return (
    <Link
      to="/"
      onClick={onClick}
      className="inline-flex shrink-0 items-center"
    >
      {image ? (
        <Images
          imgSrc={image}
          imgAlt={name}
          priority
          sizes="180px"
          className="h-7 w-auto max-w-[180px] object-contain object-left"
        />
      ) : (
        <span className="text-[24px] font-semibold leading-8 text-head">
          {name}
        </span>
      )}
    </Link>
  );
};

export default Logo;
