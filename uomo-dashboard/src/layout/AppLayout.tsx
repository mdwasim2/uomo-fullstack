import { Suspense, useEffect, useRef, useState } from "react";
import {
  Navigate,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router";
import { useQuery } from "@tanstack/react-query";
import clsx from "clsx";
import {
  Bell,
  ExternalLink,
  LogOut,
  Menu,
  Moon,
  Plus,
  Search,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { api } from "../lib/api";
import { canUseDashboard, useAuth } from "../lib/auth";
import { ago, STORE_URL } from "../lib/format";
import { useAction, useDebounced } from "../lib/hooks";
import {
  Button,
  Empty,
  IconButton,
  LoadError,
  PageSkeleton,
  Thumb,
} from "../components/ui";
import { canOpen, NAV } from "./nav";

export type Tasks = Record<
  | "orders"
  | "returns"
  | "messages"
  | "reviews"
  | "approvals"
  | "merchants"
  | "lowStock"
  | "outOfStock",
  number
> & {
  stockItems: {
    _id: string;
    productId: string;
    name: string;
    image?: string;
    color?: string;
    size?: string;
    sku?: string;
    stock: number;
  }[];
};

export const useTasks = () =>
  useQuery({
    queryKey: ["/analytics/tasks"],
    queryFn: () => api.get<Tasks>("/analytics/tasks"),
    refetchInterval: 60_000,
  });

export default function AppLayout() {
  const { user, isLoading, isError } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const close = (event: KeyboardEvent) =>
      event.key === "Escape" && setIsMenuOpen(false);
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [isMenuOpen]);

  if (isLoading) {
    return (
      <main className="mx-auto max-w-5xl p-8">
        <PageSkeleton />
      </main>
    );
  }
  if (isError) {
    return (
      <LoadError
        message="The server did not answer. Check your connection and try again."
        onRetry={() => window.location.reload()}
      />
    );
  }
  if (!canUseDashboard(user)) {
    return (
      <Navigate
        to="/signin"
        replace
        state={{ from: location.pathname + location.search }}
      />
    );
  }

  return (
    <div className="lg:pl-60">
      <a
        href="#content"
        className="sr-only z-50 rounded-control bg-ink px-4 py-2 text-on-ink focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      {isMenuOpen && (
        <div
          aria-hidden
          className="fixed inset-0 z-30 bg-black/45 lg:hidden"
          onClick={() => setIsMenuOpen(false)}
        />
      )}
      <Sidebar isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <TopBar onMenu={() => setIsMenuOpen(true)} />
      <main
        id="content"
        ref={main}
        tabIndex={-1}
        className="mx-auto max-w-[1440px] px-4 py-6 outline-none sm:px-6 lg:px-8"
      >
        <Suspense fallback={<PageSkeleton />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}

function Sidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const auth = useAuth();
  const { data: tasks } = useTasks();
  const { pathname } = useLocation();
  const nav = useRef<HTMLElement>(null);
  useEffect(() => {
    nav.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [pathname]);
  const groups = NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => canOpen(item, auth)),
  })).filter((group) => group.items.length);

  return (
    <aside
      className={clsx(
        "fixed inset-y-0 left-0 z-40 flex w-60 flex-col border-r border-line bg-surface transition-transform duration-200 lg:visible lg:z-20 lg:translate-x-0",
        isOpen ? "translate-x-0" : "invisible -translate-x-full",
      )}
    >
      <div className="flex h-16 shrink-0 items-center justify-between pr-3 pl-6">
        <NavLink
          to="/"
          className="text-[22px] leading-none font-semibold tracking-[0.04em]"
        >
          UOMO
        </NavLink>
        <IconButton
          icon={X}
          label="Close menu"
          className="lg:hidden"
          onClick={onClose}
        />
      </div>
      <nav
        ref={nav}
        aria-label="Main"
        className="min-h-0 flex-1 overflow-y-auto px-3 pb-6"
      >
        {groups.map((group, index) => (
          <div key={group.label || index} className={index ? "mt-5" : ""}>
            {group.label && (
              <h2 className="mb-1 px-3 text-sm font-normal text-muted">
                {group.label}
              </h2>
            )}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const count = item.badge ? tasks?.[item.badge as "orders"] : 0;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={item.to === "/"}
                      className={({ isActive }) =>
                        clsx(
                          "relative flex h-9 items-center gap-3 rounded-control px-3 transition-colors",
                          isActive
                            ? "bg-raised font-medium before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:bg-accent"
                            : "text-ink-2 hover:bg-raised hover:text-ink",
                        )
                      }
                    >
                      <item.icon size={18} strokeWidth={1.5} aria-hidden />
                      <span className="flex-1">{item.label}</span>
                      {Boolean(count) && (
                        <span className="text-sm text-ink-2 tabular-nums">
                          {count}
                          <span className="sr-only"> waiting</span>
                        </span>
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}

function TopBar({ onMenu }: { onMenu: () => void }) {
  const auth = useAuth();
  const canAddProduct = auth.isMerchant || auth.can("products.manage");
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-line bg-surface px-4 sm:px-6 lg:px-8">
      <IconButton
        icon={Menu}
        label="Open menu"
        className="-ml-2 lg:hidden"
        onClick={onMenu}
      />
      <GlobalSearch />
      <div className="ml-auto flex items-center gap-1">
        {canAddProduct && (
          <NavLink
            to="/products/new"
            className="mr-1 hidden h-9 items-center gap-2 rounded-control border border-line-strong/60 px-3 hover:bg-raised md:inline-flex"
          >
            <Plus size={16} aria-hidden />
            Add product
          </NavLink>
        )}
        <a
          href={STORE_URL}
          target="_blank"
          rel="noreferrer"
          aria-label="Open your store in a new tab"
          title="Open your store"
          className="inline-flex size-9 items-center justify-center rounded-control text-ink-2 hover:bg-raised hover:text-ink"
        >
          <ExternalLink size={18} strokeWidth={1.5} aria-hidden />
        </a>
        {!auth.isMerchant && <Notifications />}
        <Profile />
      </div>
    </header>
  );
}

type SearchGroup = {
  label: string;
  items: {
    id: string;
    title: string;
    detail?: string;
    image?: string;
    link: string;
  }[];
};

function GlobalSearch() {
  const [text, setText] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const term = useDebounced(text.trim(), 250);
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const { data, isFetching, isError } = useQuery({
    queryKey: ["/search", term],
    queryFn: () => api.get<{ groups: SearchGroup[] }>("/search", { q: term }),
    enabled: term.length > 1,
  });
  const results = data?.groups.flatMap((group) => group.items) || [];
  const isShown = isOpen && term.length > 1;

  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        input.current?.focus();
      }
    };
    document.addEventListener("keydown", focus);
    return () => document.removeEventListener("keydown", focus);
  }, []);

  const open = (link: string) => {
    setIsOpen(false);
    setText("");
    input.current?.blur();
    navigate(link);
  };

  return (
    <div
      className="relative min-w-0 flex-1 sm:max-w-md"
      onBlur={(event) =>
        !event.currentTarget.contains(event.relatedTarget) && setIsOpen(false)
      }
    >
      <Search
        size={16}
        aria-hidden
        className="pointer-events-none absolute top-3 left-3 text-muted"
      />
      <input
        ref={input}
        type="text"
        role="combobox"
        aria-label="Search orders, products and customers"
        aria-expanded={isShown}
        aria-controls="search-results"
        aria-activedescendant={active >= 0 ? `result-${active}` : undefined}
        placeholder="Search"
        className="control pr-16 pl-9"
        value={text}
        onFocus={() => setIsOpen(true)}
        onChange={(event) => {
          setText(event.target.value);
          setIsOpen(true);
          setActive(-1);
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setIsOpen(false);
          } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const move = event.key === "ArrowDown" ? 1 : -1;
            setActive((value) =>
              Math.min(results.length - 1, Math.max(0, value + move)),
            );
          } else if (event.key === "Enter" && results.length) {
            open(results[Math.max(0, active)].link);
          }
        }}
      />
      <kbd className="pointer-events-none absolute top-2 right-2 hidden h-6 items-center rounded border border-line px-1.5 font-sans text-xs text-muted sm:inline-flex">
        Ctrl K
      </kbd>
      {isShown && (
        <div
          id="search-results"
          role="listbox"
          aria-label="Search results"
          className="absolute top-full left-0 mt-2 max-h-[70dvh] w-full min-w-72 overflow-y-auto rounded-card border border-line bg-surface py-2 shadow-lg"
        >
          {data?.groups.map((group) => (
            <div key={group.label} role="group" aria-label={group.label}>
              <p className="px-4 pt-2 pb-1 text-sm text-muted">{group.label}</p>
              {group.items.map((item) => {
                const index = results.indexOf(item);
                return (
                  <button
                    key={item.id}
                    id={`result-${index}`}
                    type="button"
                    role="option"
                    aria-selected={index === active}
                    onClick={() => open(item.link)}
                    className={clsx(
                      "flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-raised",
                      index === active && "bg-raised",
                    )}
                  >
                    {item.image && <Thumb src={item.image} size={32} />}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate">{item.title}</span>
                      <span className="block truncate text-sm text-muted">
                        {item.detail}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
          {!results.length && (
            <p className="px-4 py-2 text-ink-2">
              {isError
                ? "Search is not available right now"
                : isFetching || !data
                  ? "Searching"
                  : `Nothing matches "${term}"`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/** A menu that closes on Escape and when focus or a click goes elsewhere. */
function Popup({
  button,
  children,
}: {
  button: (props: {
    onClick: () => void;
    "aria-expanded": boolean;
  }) => React.ReactNode;
  children: (close: () => void) => React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!isOpen) return;
    const away = (event: PointerEvent) =>
      !box.current?.contains(event.target as Node) && setIsOpen(false);
    const key = (event: KeyboardEvent) =>
      event.key === "Escape" && setIsOpen(false);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [isOpen]);
  return (
    <div ref={box} className="relative">
      {button({ onClick: () => setIsOpen(!isOpen), "aria-expanded": isOpen })}
      {isOpen && children(() => setIsOpen(false))}
    </div>
  );
}

type Notice = {
  _id: string;
  title: string;
  body?: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
};

function Notifications() {
  const navigate = useNavigate();
  const { data } = useQuery({
    queryKey: ["/notifications"],
    queryFn: () =>
      api.get<{ items: Notice[]; unread: number }>("/notifications"),
    refetchInterval: 45_000,
  });
  const read = useAction(
    (ids?: string[]) => api.put("/notifications/read", { ids }),
    {
      refresh: ["/notifications"],
    },
  );
  const unread = data?.unread || 0;
  return (
    <Popup
      button={(props) => (
        <button
          type="button"
          {...props}
          aria-label={
            unread ? `Notifications, ${unread} unread` : "Notifications"
          }
          className="relative inline-flex size-9 items-center justify-center rounded-control text-ink-2 hover:bg-raised hover:text-ink"
        >
          <Bell size={18} strokeWidth={1.5} aria-hidden />
          {unread > 0 && (
            <span
              aria-hidden
              className="absolute top-0 right-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] leading-none font-medium text-white tabular-nums ring-2 ring-surface"
            >
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </button>
      )}
    >
      {(close) => (
        <div className="fixed inset-x-3 top-[68px] rounded-card border border-line bg-surface shadow-lg sm:absolute sm:inset-x-auto sm:top-full sm:right-0 sm:mt-2 sm:w-96">
          <div className="flex h-12 items-center justify-between border-b border-line pr-2 pl-4">
            <h2 className="text-base">Notifications</h2>
            {unread > 0 && (
              <Button
                small
                variant="quiet"
                onClick={() => read.mutate(undefined)}
              >
                Mark all as read
              </Button>
            )}
          </div>
          {data?.items.length ? (
            <ul className="max-h-[60dvh] overflow-y-auto py-1">
              {data.items.map((item) => (
                <li key={item._id}>
                  <button
                    type="button"
                    className="flex w-full gap-3 px-4 py-2.5 text-left hover:bg-raised"
                    onClick={() => {
                      if (!item.isRead) read.mutate([item._id]);
                      if (item.link) navigate(item.link);
                      close();
                    }}
                  >
                    <span
                      className={clsx(
                        "mt-2 size-2 shrink-0 rounded-full",
                        !item.isRead && "bg-accent",
                      )}
                    >
                      {!item.isRead && <span className="sr-only">Unread</span>}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block">{item.title}</span>
                      <span className="block truncate text-sm text-muted">
                        {[item.body, ago(item.createdAt)]
                          .filter(Boolean)
                          .join(", ")}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <Empty title="Nothing new">
              New orders, carts, returns, messages and stock alerts appear here.
            </Empty>
          )}
        </div>
      )}
    </Popup>
  );
}

function Profile() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(
    document.documentElement.dataset.theme === "dark",
  );
  const item =
    "flex h-10 w-full items-center gap-3 px-4 text-left hover:bg-raised";
  const role =
    user?.role === "admin"
      ? "Super admin"
      : user?.role === "merchant"
        ? user.businessName || "Merchant"
        : user?.roleName || "Staff";
  return (
    <Popup
      button={(props) => (
        <button
          type="button"
          {...props}
          aria-label="Your account"
          className="ml-1 flex size-9 items-center justify-center overflow-hidden rounded-full bg-ink font-medium text-on-ink"
        >
          {user?.profileImage ? (
            <img
              src={user.profileImage}
              alt=""
              className="size-full object-cover"
            />
          ) : (
            user?.name.charAt(0).toUpperCase()
          )}
        </button>
      )}
    >
      {(close) => (
        <div className="absolute top-full right-0 mt-2 w-60 rounded-card border border-line bg-surface py-2 shadow-lg">
          <div className="mb-2 border-b border-line px-4 pt-1 pb-3">
            <p className="truncate font-medium">{user?.name}</p>
            <p className="truncate text-sm text-muted">{role}</p>
          </div>
          <NavLink to="/profile" className={item} onClick={close}>
            <UserRound size={18} strokeWidth={1.5} aria-hidden />
            Your profile
          </NavLink>
          <button
            type="button"
            className={item}
            onClick={() => {
              const next = !isDark;
              setIsDark(next);
              if (next) document.documentElement.dataset.theme = "dark";
              else delete document.documentElement.dataset.theme;
              localStorage.setItem("uomo_theme", next ? "dark" : "light");
            }}
          >
            {isDark ? (
              <Sun size={18} strokeWidth={1.5} aria-hidden />
            ) : (
              <Moon size={18} strokeWidth={1.5} aria-hidden />
            )}
            {isDark ? "Light colors" : "Dark colors"}
          </button>
          <button
            type="button"
            className={item}
            onClick={async () => {
              await signOut();
              navigate("/signin");
            }}
          >
            <LogOut size={18} strokeWidth={1.5} aria-hidden />
            Sign out
          </button>
        </div>
      )}
    </Popup>
  );
}
