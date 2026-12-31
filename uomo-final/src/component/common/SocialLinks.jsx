"use client";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaPinterest,
  FaTiktok,
  FaWhatsapp,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { useSettings } from "@/lib/settingsContext";

const PROFILES = [
  ["facebook", "Facebook", FaFacebookF],
  ["instagram", "Instagram", FaInstagram],
  ["x", "X", FaXTwitter],
  ["youtube", "YouTube", FaYoutube],
  ["tiktok", "TikTok", FaTiktok],
  ["pinterest", "Pinterest", FaPinterest],
  ["linkedin", "LinkedIn", FaLinkedinIn],
  ["whatsapp", "WhatsApp", FaWhatsapp],
];

/** Only the profiles filled in on the dashboard. */
const SocialLinks = ({ className = "flex flex-wrap -ml-3", label }) => {
  const { social } = useSettings();
  const profiles = PROFILES.filter(([key]) => social[key]);
  if (!profiles.length) return null;

  return (
    <div className={className}>
      {profiles.map(([key, name, Icon]) => (
        <a
          key={key}
          href={social[key]}
          target="_blank"
          rel="noreferrer"
          aria-label={name}
          className="flex h-10 w-10 items-center justify-center text-second hover:text-head"
        >
          <Icon size={16} />
        </a>
      ))}
      {label}
    </div>
  );
};

export default SocialLinks;
