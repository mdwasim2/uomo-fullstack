import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { getAuthUser } from "../utils/auth";

// Assume these icons are imported from an icon library
import {
  BoxCubeIcon,
  CalenderIcon,
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  ListIcon,
  PageIcon,
  PieChartIcon,
  PlugInIcon,
  TableIcon,
  UserCircleIcon,
} from "../icons";
import { useSidebar } from "../context/SidebarContext";
import SidebarWidget from "./SidebarWidget";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const navItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Dashboard",
    path: "/",
  },
  {
    icon: <CalenderIcon />,
    name: "Calendar",
    path: "/calendar",
  },
  {
    icon: <UserCircleIcon />,
    name: "User Profile",
    path: "/profile",
  },
  {
    icon: <TableIcon />,
    name: "Products",
    path: "/products",
  },
  {
    icon: <TableIcon />,
    name: "Product List",
    path: "/products/manage",
  },
  {
    icon: <TableIcon />,
    name: "Variants",
    path: "/variants",
  },
  {
    icon: <TableIcon />,
    name: "Categories",
    path: "/categories",
  },
  {
    icon: <TableIcon />,
    name: "Brands",
    path: "/brands",
  },
  {
    icon: <TableIcon />,
    name: "Banners",
    path: "/banners",
  },
  {
    icon: <TableIcon />,
    name: "Journals",
    path: "/journals",
  },
  {
    icon: <TableIcon />,
    name: "Collection Sections",
    path: "/collection-sections",
  },
  {
    icon: <TableIcon />,
    name: "Spring Collections",
    path: "/spring-collections",
  },
  {
    icon: <TableIcon />,
    name: "Limited Editions",
    path: "/limited-editions",
  },
  {
    icon: <TableIcon />,
    name: "Merchants",
    path: "/merchants",
  },
  {
    icon: <TableIcon />,
    name: "Users",
    path: "/users",
  },
  {
    icon: <TableIcon />,
    name: "Orders Manage",
    path: "/orders-manage",
  },
  {
    icon: <TableIcon />,
    name: "Delivery Charge Manage",
    path: "/delivery-charge-settings",
  },
  {
    icon: <TableIcon />,
    name: "Partner Companies",
    path: "/partner-companies",
  },
  {
    icon: <TableIcon />,
    name: "Store Locations",
    path: "/store-locations",
  },
  {
    icon: <ListIcon />,
    name: "Forms",
    subItems: [{ name: "Form Elements", path: "/form-elements", pro: false }],
  },
  {
    icon: <PageIcon />,
    name: "Pages",
    subItems: [
      { name: "Blank Page", path: "/blank", pro: false },
      { name: "404 Error", path: "/error-404", pro: false },
    ],
  },
];

const othersItems: NavItem[] = [
  {
    icon: <PieChartIcon />,
    name: "Charts",
    subItems: [
      { name: "Line Chart", path: "/line-chart", pro: false },
      { name: "Bar Chart", path: "/bar-chart", pro: false },
    ],
  },
  {
    icon: <BoxCubeIcon />,
    name: "UI Elements",
    subItems: [
      { name: "Alerts", path: "/alerts", pro: false },
      { name: "Avatar", path: "/avatars", pro: false },
      { name: "Badge", path: "/badge", pro: false },
      { name: "Buttons", path: "/buttons", pro: false },
      { name: "Images", path: "/images", pro: false },
      { name: "Videos", path: "/videos", pro: false },
    ],
  },
  {
    icon: <PlugInIcon />,
    name: "Authentication",
    subItems: [
      { name: "Sign In", path: "/signin", pro: false },
      { name: "Sign Up", path: "/signup", pro: false },
    ],
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {},
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const [userRole, setUserRole] = useState<string | null>(null);

  // const isActive = (path: string) => location.pathname === path;
  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname],
  );

  useEffect(() => {
    const initializeUser = async () => {
      try {
        const user = await getAuthUser();
        setUserRole(user?.role ?? null);
      } catch (_error) {
        setUserRole(null);
      }
    };

    initializeUser();
  }, []);

  useEffect(() => {
    let submenuMatched = false;
    ["main", "others"].forEach((menuType) => {
      const items = menuType === "main" ? navItems : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType as "main" | "others",
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [location, isActive]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const renderMenuItems = (items: NavItem[], menuType: "main" | "others") => (
    <ul className="flex flex-col gap-2">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 cursor-pointer ${
                openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "bg-gray-900 text-white shadow-sm dark:bg-white/14 dark:text-white dark:shadow-[inset_0_0_0_1px_rgba(255,255,255,0.12)]"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
              } ${
                !isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "lg:justify-start"
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "bg-white text-gray-900 shadow-sm dark:bg-white dark:text-slate-900"
                    : "bg-gray-100 text-gray-500 group-hover:bg-gray-200 group-hover:text-gray-900 dark:bg-white/10 dark:text-slate-300 dark:group-hover:bg-white/20 dark:group-hover:text-white"
                }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="truncate">{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto h-5 w-5 transition-transform duration-200 ${
                    openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                      ? "rotate-180 text-gray-900 dark:text-white"
                      : ""
                  }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                to={nav.path}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                  isActive(nav.path)
                    ? "bg-gray-900 text-white shadow-sm dark:bg-white dark:text-slate-900"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                }`}
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg transition ${
                    isActive(nav.path)
                      ? "bg-white text-gray-900 dark:bg-slate-900 dark:text-white"
                      : "bg-gray-100 text-gray-500 group-hover:bg-gray-200 group-hover:text-gray-900 dark:bg-white/10 dark:text-slate-300 dark:group-hover:bg-white/20 dark:group-hover:text-white"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="truncate">{nav.name}</span>
                )}
              </Link>
            )
          )}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-2 ml-11 space-y-1.5 border-l border-gray-200 pl-3 dark:border-white/10">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      to={subItem.path}
                      className={`flex items-center rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                        isActive(subItem.path)
                          ? "bg-gray-900 text-white dark:bg-white/14 dark:text-white"
                          : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
                      }`}
                    >
                      {subItem.name}
                      <span className="flex items-center gap-1 ml-auto">
                        {subItem.new && (
                          <span
                            className={`ml-auto ${
                              isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                            } menu-dropdown-badge`}
                          >
                            new
                          </span>
                        )}
                        {subItem.pro && (
                          <span
                            className={`ml-auto ${
                              isActive(subItem.path)
                                ? "menu-dropdown-badge-active"
                                : "menu-dropdown-badge-inactive"
                            } menu-dropdown-badge`}
                          >
                            pro
                          </span>
                        )}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  const mainNavItems = useMemo(() => {
    const items = [...navItems];
    if (userRole === "admin") {
      items.push({
        icon: <TableIcon />,
        name: "Merchants",
        path: "/merchants",
      });
    }
    return items;
  }, [userRole]);

  return (
    <aside
      className={`fixed top-0 left-0 z-50 mt-3 ml-3 flex h-[calc(100vh-24px)] flex-col rounded-3xl border border-gray-200 bg-gradient-to-b from-white via-gray-50 to-white px-4 text-gray-800 shadow-[0_20px_50px_rgba(15,23,42,0.12)] transition-all duration-300 ease-in-out dark:border-slate-800/70 dark:bg-gradient-to-b dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-100 dark:shadow-[0_20px_50px_rgba(15,23,42,0.45)]
        ${
          isExpanded || isMobileOpen
            ? "w-[300px]"
            : isHovered
              ? "w-[300px]"
              : "w-[96px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`flex items-center border-b border-gray-200 py-6 dark:border-white/10 ${
          !isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link to="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <div>
              <img
                className="dark:hidden"
                src="/images/logo/logo.png"
                alt="Logo"
                width={112}
                height={40}
              />
              <img
                className="hidden dark:block"
                src="/images/logo/logo.png"
                alt="Logo"
                width={112}
                height={40}
              />
              <p className="mt-1.5 text-[11px] uppercase tracking-[0.14em] text-gray-500 dark:text-slate-400">
                Commerce OS
              </p>
            </div>
          ) : (
            <img
              src="/images/logo/logo.png"
              alt="Logo"
              width={50}
              height={32}
            />
          )}
        </Link>
      </div>
      <div className="no-scrollbar flex flex-col overflow-y-auto py-5 duration-300 ease-linear">
        <nav className="mb-5">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-3 flex text-[11px] uppercase leading-[20px] tracking-[0.16em] text-gray-500 dark:text-slate-400 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Main"
                ) : (
                  <HorizontaLDots className="size-6" />
                )}
              </h2>
              {renderMenuItems(mainNavItems, "main")}
            </div>
            <div className="">
              <h2
                className={`mb-3 flex text-[11px] uppercase leading-[20px] tracking-[0.16em] text-gray-500 dark:text-slate-400 ${
                  !isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "justify-start"
                }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Utilities"
                ) : (
                  <HorizontaLDots />
                )}
              </h2>
              {renderMenuItems(othersItems, "others")}
            </div>
          </div>
        </nav>
        {isExpanded || isHovered || isMobileOpen ? <SidebarWidget /> : null}
      </div>
    </aside>
  );
};

export default AppSidebar;
