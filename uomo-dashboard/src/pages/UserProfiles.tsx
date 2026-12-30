import { useEffect, useState } from "react";
import PageBreadcrumb from "../components/common/PageBreadCrumb";
import UserMetaCard from "../components/UserProfile/UserMetaCard";
import UserInfoCard from "../components/UserProfile/UserInfoCard";
import UserAddressCard from "../components/UserProfile/UserAddressCard";
import PageMeta from "../components/common/PageMeta";
import { authApi } from "../utils/apiClient";

type User = {
  id: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
  merchantStatus?: string;
  businessDescription?: string;
  businessAddress?: string;
  profileImage?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
};

export default function UserProfiles() {
  const [user, setUser] = useState<User | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const loadUser = async () => {
      try {
        const me = await authApi.getMe();
        const profile = me.user || me;
        setUser(profile as User);
      } catch (err: any) {
        setError(err?.message || "Unable to load profile");
      }
    };

    loadUser();
  }, []);

  const handleProfileSave = async (data: any) => {
    try {
      setError("");
      const updated = await authApi.updateMe(data);
      setUser(updated);
      setMessage("Profile updated successfully");
    } catch (err: any) {
      setError(err?.message || "Unable to update profile");
    }
  };

  return (
    <>
      <PageMeta
        title="User Profile | Uomo Dashboard"
        description="Update your profile and manage user data"
      />
      <PageBreadcrumb pageTitle="Profile" />
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/[0.03] lg:p-6">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-7">
          Profile
        </h3>
        {error && <div className="mb-3 text-red-600">{error}</div>}
        {message && <div className="mb-3 text-green-600">{message}</div>}
        <div className="space-y-6">
          <UserMetaCard user={user || {}} />
          {user && <UserInfoCard user={user} onSave={handleProfileSave} />}
          {user && <UserAddressCard user={user} onSave={handleProfileSave} />}
        </div>
      </div>
    </>
  );
}
