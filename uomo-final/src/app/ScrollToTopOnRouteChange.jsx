"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const ScrollToTopOnRouteChange = () => {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [pathname]);

  return null;
};

export default ScrollToTopOnRouteChange;
