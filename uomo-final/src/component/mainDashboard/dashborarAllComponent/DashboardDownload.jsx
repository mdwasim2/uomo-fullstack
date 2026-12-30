import { Link } from "react-router-dom";

// The store sells physical goods only, so there is nothing to list yet
const DashboardDownload = () => (
  <div className="w-full px-4 pt-8 sm:px-6 sm:pt-14 lg:px-0 lg:pt-25">
    <div className="border border-footer p-10 text-center">
      <h2 className="texts_18_medium text-head">No downloads yet</h2>
      <p className="py-4 texts_14_regular text-second">
        Files from digital purchases will appear here.
      </p>
      <Link
        to="/shop"
        className="inline-block bg-head px-8 py-4 texts_14_medium text-white"
      >
        BROWSE THE SHOP
      </Link>
    </div>
  </div>
);

export default DashboardDownload;
