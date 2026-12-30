import { useState, useEffect } from "react";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { useNavigate } from "react-router";
import { getAuthUser, logout, type AuthResponse } from "../../utils/auth";

export default function UserDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<AuthResponse | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const loadUser = async () => {
      const userData = await getAuthUser();
      setUser(userData);
    };
    loadUser();
  }, []);

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };

  const closeDropdown = () => {
    setIsOpen(false);
  };

  const handleLogout = async () => {
    await logout();
    closeDropdown();
    navigate("/signin");
  };

  const displayName = user?.name || "Guest";
  const displayEmail = user?.email || user?.phone || "No Email";
  const displayRole = (user?.role || "user").replace(/^(.)/, (value) =>
    value.toUpperCase(),
  );
  const avatarLetter = displayName.charAt(0).toUpperCase();

  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        className="dropdown-toggle flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-2 py-1.5 text-gray-700 shadow-sm transition hover:border-gray-300 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:border-gray-600 dark:hover:bg-gray-700"
      >
        <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-slate-800 to-slate-600 text-sm font-semibold text-white dark:from-slate-100 dark:to-slate-300 dark:text-slate-900">
          {avatarLetter}
        </span>

        <span className="hidden min-w-0 text-left sm:block">
          <span className="block truncate text-sm font-semibold text-gray-800 dark:text-white/90">
            {displayName}
          </span>
          <span className="block text-xs text-gray-500 dark:text-gray-400">
            {displayRole}
          </span>
        </span>
        <svg
          className={`stroke-gray-500 transition-transform duration-200 dark:stroke-gray-400 ${
            isOpen ? "rotate-180" : ""
          }`}
          width="18"
          height="20"
          viewBox="0 0 18 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.3125 8.65625L9 13.3437L13.6875 8.65625"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute right-0 mt-3 flex w-[280px] flex-col rounded-2xl border border-gray-200 bg-white p-3 shadow-xl dark:border-gray-700 dark:bg-gray-900"
      >
        <div className="rounded-xl border border-gray-100 bg-gray-50 p-3 dark:border-gray-800 dark:bg-white/[0.03]">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-slate-800 to-slate-600 text-sm font-semibold text-white dark:from-slate-100 dark:to-slate-300 dark:text-slate-900">
              {avatarLetter}
            </span>
            <div className="min-w-0">
              <span className="block truncate text-sm font-semibold text-gray-800 dark:text-white/90">
                {displayName}
              </span>
              <span className="mt-0.5 block truncate text-xs text-gray-500 dark:text-gray-400">
                {displayEmail}
              </span>
            </div>
          </div>
          <span className="mt-3 inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300">
            Role: {displayRole}
          </span>
        </div>

        <ul className="flex flex-col gap-1 border-b border-gray-200 pb-3 pt-3 dark:border-gray-700">
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              to="/profile"
              className="group flex items-center gap-3 rounded-lg px-3 py-2 text-theme-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white"
            >
              Profile
            </DropdownItem>
          </li>
        </ul>
        <button
          onClick={handleLogout}
          className="mt-3 flex w-full items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-left font-medium text-red-700 transition hover:bg-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300 dark:hover:bg-red-500/20"
        >
          Log out
        </button>
      </Dropdown>
    </div>
  );
}
