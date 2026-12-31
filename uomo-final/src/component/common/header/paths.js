/** Whether a menu link leads to the page being viewed, or one below it. */
export const isCurrentPath = (pathname, url) => {
  const path = String(url || "").split(/[?#]/)[0];
  if (!path.startsWith("/")) return false;
  if (path === "/") return pathname === "/";
  if (path === "/shop" && pathname.startsWith("/shop-single")) return true;
  return pathname === path || pathname.startsWith(`${path}/`);
};
