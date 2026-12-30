import OrderDetail from "@/component/mainDashboard/OrderDetail";

const Page = async ({ params }) => <OrderDetail id={(await params).id} />;

export default Page;
