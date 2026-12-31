"use client";

import { Link } from "react-router-dom";
import { useSettings } from "@/lib/settingsContext";

const Announcement = () => {
  const { enabled, text, url } = useSettings().announcement;
  if (!enabled || !text) return null;

  return (
    <div className="bg-head px-4 py-2 text-center text-white texts_14_regular">
      {url ? (
        <Link to={url} className="underline underline-offset-4 outline-white">
          {text}
        </Link>
      ) : (
        text
      )}
    </div>
  );
};

export default Announcement;
