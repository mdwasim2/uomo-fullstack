import { BrowserRouter as Router, Routes, Route } from "react-router";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import UserProfiles from "./pages/UserProfiles";
import Videos from "./pages/UiElements/Videos";
import Images from "./pages/UiElements/Images";
import Alerts from "./pages/UiElements/Alerts";
import Badges from "./pages/UiElements/Badges";
import Avatars from "./pages/UiElements/Avatars";
import Buttons from "./pages/UiElements/Buttons";
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";
import Calendar from "./pages/Calendar";
import BasicTables from "./pages/Tables/BasicTables";
import CategoriesPage from "./pages/Tables/CategoriesPage";
import ProductsPage from "./pages/Tables/ProductsPage";
import ProductManagePage from "./pages/Tables/ProductManagePage";
import VariantsPage from "./pages/Tables/VariantsPage";
import BrandsPage from "./pages/Tables/BrandsPage";
import BannersPage from "./pages/Tables/BannersPage";
import JournalsPage from "./pages/Tables/JournalsPage";
import CollectionSectionsPage from "./pages/Tables/CollectionSectionsPage";
import SpringCollectionsPage from "./pages/Tables/SpringCollectionsPage";
import LimitedEditionsPage from "./pages/Tables/LimitedEditionsPage";
import MerchantsPage from "./pages/Tables/MerchantsPage";
import UsersPage from "./pages/Tables/UsersPage";
import DeliveryChargesPage from "./pages/Tables/DeliveryChargesPage";
import OrdersManagePage from "./pages/Tables/OrdersManagePage";
import PartnerCompaniesPage from "./pages/Tables/PartnerCompaniesPage";
import StoreLocationsPage from "./pages/Tables/StoreLocationsPage";
import FormElements from "./pages/Forms/FormElements";
import Blank from "./pages/Blank";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";

export default function App() {
  return (
    <>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Dashboard Layout */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index path="/" element={<Home />} />

              {/* Others Page */}
              <Route path="/profile" element={<UserProfiles />} />
              <Route path="/calendar" element={<Calendar />} />
              <Route path="/blank" element={<Blank />} />

              {/* Forms */}
              <Route path="/form-elements" element={<FormElements />} />

              {/* Tables */}
              <Route path="/basic-tables" element={<BasicTables />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/products/manage" element={<ProductManagePage />} />
              <Route path="/variants" element={<VariantsPage />} />
              <Route path="/brands" element={<BrandsPage />} />
              <Route path="/banners" element={<BannersPage />} />
              <Route path="/journals" element={<JournalsPage />} />
              <Route
                path="/collection-sections"
                element={<CollectionSectionsPage />}
              />
              <Route
                path="/spring-collections"
                element={<SpringCollectionsPage />}
              />
              <Route
                path="/limited-editions"
                element={<LimitedEditionsPage />}
              />
              <Route path="/merchants" element={<MerchantsPage />} />
              <Route path="/users" element={<UsersPage />} />
              <Route path="/orders-manage" element={<OrdersManagePage />} />
              <Route
                path="/delivery-charge-settings"
                element={<DeliveryChargesPage />}
              />
              <Route
                path="/partner-companies"
                element={<PartnerCompaniesPage />}
              />
              <Route path="/store-locations" element={<StoreLocationsPage />} />

              {/* Ui Elements */}
              <Route path="/alerts" element={<Alerts />} />
              <Route path="/avatars" element={<Avatars />} />
              <Route path="/badge" element={<Badges />} />
              <Route path="/buttons" element={<Buttons />} />
              <Route path="/images" element={<Images />} />
              <Route path="/videos" element={<Videos />} />

              {/* Charts */}
              <Route path="/line-chart" element={<LineChart />} />
              <Route path="/bar-chart" element={<BarChart />} />
            </Route>
          </Route>

          {/* Auth Layout */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Fallback Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Router>
    </>
  );
}
