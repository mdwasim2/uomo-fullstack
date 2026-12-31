import DashboardLayout from "@/component/mainDashboard/rootDashboard/DashboardLayout";

export const metadata = {
  title: "My account",
  robots: { index: false, follow: false },
};

const Layout = ({ children }) => <DashboardLayout>{children}</DashboardLayout>;

export default Layout;
