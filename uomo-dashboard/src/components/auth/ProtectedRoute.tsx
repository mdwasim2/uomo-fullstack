import { Navigate, Outlet } from "react-router";
import { useEffect, useState } from "react";
import { getAuthUser, logout } from "../../utils/auth";

export default function ProtectedRoute() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const checkUser = async () => {
      try {
        const user = await getAuthUser();
        setUser(user);
        console.log("✅ User authenticated:", user?.name);
      } catch (error) {
        console.error("❌ Auth check failed:", error);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkUser();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <p className="text-lg font-semibold">Loading...</p>
          <p className="text-sm text-gray-500">Verifying your session</p>
        </div>
      </div>
    );
  }

  // Not authenticated
  if (!user) {
    console.log("❌ Not authenticated - redirecting to signin");
    return <Navigate to="/signin" replace />;
  }

  // Check role
  if (user.role !== "admin" && user.role !== "merchant") {
    console.log("❌ Insufficient permissions");
    return <Navigate to="/signin" replace />;
  }

  // Merchant must be approved
  if (user.role === "merchant" && user.merchantStatus !== "approved") {
    console.log("❌ Merchant account not approved", user.merchantStatus);
    logout();
    return <Navigate to="/signin" replace />;
  }

  // Allowed
  console.log("✅ Access granted for role:", user.role);
  return <Outlet context={{ user }} />;
}
