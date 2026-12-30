"use client";

import Link from "next/link";
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
} from "next/navigation";
import { forwardRef, useEffect, useMemo, useState } from "react";

const ROUTE_STATE_PREFIX = "uomo-route-state:";

const isExternalUrl = (value) => /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(value);

const normalizeHref = (to) => {
  if (!to) {
    return "/";
  }

  if (typeof to === "string") {
    return to;
  }

  const pathname = to.pathname || "/";
  const search = to.search || "";
  const hash = to.hash || "";

  return `${pathname}${search}${hash}`;
};

const toComparablePath = (href) => {
  if (!href) {
    return "/";
  }

  return href.split("#")[0].split("?")[0] || "/";
};

const persistRouteState = (href, state) => {
  if (typeof window === "undefined" || state === undefined) {
    return;
  }

  try {
    sessionStorage.setItem(
      `${ROUTE_STATE_PREFIX}${href}`,
      JSON.stringify(state),
    );
  } catch {
    // ignore storage failures
  }
};

const readRouteState = (href) => {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const raw = sessionStorage.getItem(`${ROUTE_STATE_PREFIX}${href}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const useNavigate = () => {
  const router = useRouter();

  return (to, options = {}) => {
    if (typeof to === "number") {
      window.history.go(to);
      return;
    }

    const href = normalizeHref(to);
    persistRouteState(href, options.state);

    if (options.replace) {
      router.replace(href);
      return;
    }

    router.push(href);
  };
};

export const useLocation = () => {
  const pathname = usePathname() || "/";
  const [search, setSearch] = useState("");
  const [hash, setHash] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    setSearch(window.location.search || "");
    setHash(window.location.hash || "");
  }, [pathname]);

  const href = `${pathname}${search}`;
  const state = useMemo(() => readRouteState(href), [href]);

  return {
    pathname,
    search,
    hash,
    state,
    key: href,
  };
};

export const useParams = () => useNextParams();

export const Outlet = () => null;

export const NavLink = ({ to, end = false, className, children, ...props }) => {
  const pathname = usePathname() || "/";
  const href = normalizeHref(to);
  const comparableHref = toComparablePath(href);
  const isActive = end
    ? pathname === comparableHref
    : comparableHref === "/"
      ? pathname === "/"
      : pathname === comparableHref ||
        pathname.startsWith(`${comparableHref}/`);

  const resolvedClassName =
    typeof className === "function"
      ? className({ isActive, isPending: false })
      : className;
  const resolvedChildren =
    typeof children === "function"
      ? children({ isActive, isPending: false })
      : children;

  return (
    <CompatLink to={href} className={resolvedClassName} {...props}>
      {resolvedChildren}
    </CompatLink>
  );
};

const CompatLink = forwardRef(function CompatLink(
  { to, href, state, onClick, children, ...props },
  ref,
) {
  const pathname = usePathname() || "/";
  const destination = normalizeHref(to ?? href);
  const resolvedHref =
    destination.startsWith("/") ||
    destination.startsWith("#") ||
    destination.startsWith("?") ||
    isExternalUrl(destination)
      ? destination
      : `${pathname.replace(/\/$/, "")}/${destination}`;

  const handleClick = (event) => {
    onClick?.(event);

    if (event.defaultPrevented) {
      return;
    }

    persistRouteState(resolvedHref, state);
  };

  if (isExternalUrl(resolvedHref)) {
    return (
      <a ref={ref} href={resolvedHref} onClick={handleClick} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link ref={ref} href={resolvedHref} onClick={handleClick} {...props}>
      {children}
    </Link>
  );
});

export { CompatLink as Link };
