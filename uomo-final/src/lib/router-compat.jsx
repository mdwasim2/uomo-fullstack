"use client";

import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";

/**
 * The parts of react-router-dom this app uses, on top of Next navigation.
 * next.config.mjs points the "react-router-dom" import here.
 */
const isExternal = (href) => /^(?:https?:|mailto:|tel:|\/\/)/i.test(href);

// Links typed in the dashboard may leave out the first slash. Anything else
// with a scheme, such as "javascript:", ends up as a harmless path.
const toHref = (to) => {
  const href = String(to || "/").trim();
  return isExternal(href) || /^[/#?]/.test(href) ? href : `/${href}`;
};

export const Link = ({ to, children, ...props }) => {
  const href = toHref(to);
  return isExternal(href) ? (
    <a href={href} {...props}>
      {children}
    </a>
  ) : (
    <NextLink href={href} {...props}>
      {children}
    </NextLink>
  );
};

export const useNavigate = () => {
  const router = useRouter();
  return (to, { replace = false } = {}) => {
    if (typeof to === "number") window.history.go(to);
    else if (replace) router.replace(toHref(to));
    else router.push(toHref(to));
  };
};

export const useLocation = () => ({ pathname: usePathname() || "/" });
