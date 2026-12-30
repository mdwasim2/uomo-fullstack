// Carts and orders are personal, so search engines skip them
export const metadata = {
  title: "Cart",
  robots: { index: false, follow: true },
};

const Layout = ({ children }) => children;

export default Layout;
