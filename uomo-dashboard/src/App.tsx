import { lazy, type ComponentType } from "react";
import {
  createBrowserRouter,
  isRouteErrorResponse,
  RouterProvider,
  useRouteError,
} from "react-router";
import { Button, ButtonLink, Empty } from "./components/ui";
import AppLayout from "./layout/AppLayout";
import { canOpen, NAV } from "./layout/nav";
import { useAuth } from "./lib/auth";
import SignIn from "./pages/SignIn";

type Loader = () => Promise<{ default: ComponentType }>;

/** Every screen, with the menu entry whose permission it needs. */
const PAGES: [path: string, load: Loader, nav?: string][] = [
  ["/", () => import("./pages/Overview")],
  ["/reports", () => import("./pages/Reports")],
  ["/orders", () => import("./pages/Orders")],
  ["/orders/:id", () => import("./pages/OrderDetail"), "/orders"],
  ["/incomplete-orders", () => import("./pages/IncompleteOrders")],
  ["/payments", () => import("./pages/Payments")],
  ["/returns", () => import("./pages/Returns")],
  ["/products", () => import("./pages/Products")],
  ["/products/:id", () => import("./pages/ProductEditor"), "/products"],
  ["/categories", () => import("./pages/Categories")],
  ["/brands", () => import("./pages/Brands")],
  ["/inventory", () => import("./pages/Inventory")],
  ["/customers", () => import("./pages/Customers")],
  ["/customers/:id", () => import("./pages/CustomerDetail"), "/customers"],
  ["/merchants", () => import("./pages/Merchants")],
  ["/reviews", () => import("./pages/Reviews")],
  ["/messages", () => import("./pages/Messages")],
  ["/coupons", () => import("./pages/Coupons")],
  ["/subscribers", () => import("./pages/Subscribers")],
  ["/website/home", () => import("./pages/website/Homepage")],
  ["/website/pages", () => import("./pages/website/Pages")],
  [
    "/website/pages/:id",
    () => import("./pages/website/PageEditor"),
    "/website/pages",
  ],
  ["/website/journal", () => import("./pages/website/Journal")],
  [
    "/website/journal/:id",
    () => import("./pages/website/JournalEditor"),
    "/website/journal",
  ],
  ["/website/faq", () => import("./pages/website/Faq")],
  ["/website/collections", () => import("./pages/website/Collections")],
  ["/website/menus", () => import("./pages/website/Menus")],
  ["/website/appearance", () => import("./pages/website/Appearance")],
  ["/website/media", () => import("./pages/website/MediaLibrary")],
  ["/website/seo", () => import("./pages/website/Seo")],
  ["/website/speed", () => import("./pages/website/Speed")],
  ["/website/partners", () => import("./pages/website/Partners")],
  ["/website/stores", () => import("./pages/website/Stores")],
  ["/calendar", () => import("./pages/Calendar")],
  ["/settings", () => import("./pages/settings/Settings")],
  ["/staff", () => import("./pages/settings/Staff")],
  ["/activity", () => import("./pages/settings/Activity")],
  ["/profile", () => import("./pages/settings/Profile")],
];

const NAV_ITEMS = new Map(
  NAV.flatMap((group) => group.items).map((item) => [item.to, item]),
);

function guarded(load: Loader, nav: string) {
  const Page = lazy(load);
  const item = NAV_ITEMS.get(nav);
  return function Guarded() {
    const auth = useAuth();
    return !item || canOpen(item, auth) ? (
      <Page />
    ) : (
      <Empty
        title="Your role does not include this"
        action={<ButtonLink to="/">Go to the overview</ButtonLink>}
      >
        Ask an administrator if you need it.
      </Empty>
    );
  };
}

function NotFound() {
  return (
    <Empty
      title="This page does not exist"
      action={<ButtonLink to="/">Go to the overview</ButtonLink>}
    />
  );
}

function RouteError() {
  const error = useRouteError();
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;
  return (
    <div role="alert">
      <Empty
        title="This screen stopped working"
        action={
          <Button onClick={() => window.location.reload()}>Reload</Button>
        }
      >
        Reload to try again. Anything you had already saved is safe.
      </Empty>
    </div>
  );
}

const router = createBrowserRouter([
  { path: "/signin", element: <SignIn />, errorElement: <RouteError /> },
  {
    path: "/signup",
    lazy: async () => ({ Component: (await import("./pages/SignUp")).default }),
    errorElement: <RouteError />,
  },
  {
    element: <AppLayout />,
    errorElement: <RouteError />,
    children: [
      ...PAGES.map(([path, load, nav]) => ({
        path,
        Component: guarded(load, nav || path),
        errorElement: <RouteError />,
      })),
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default function App() {
  return <RouterProvider router={router} />;
}
