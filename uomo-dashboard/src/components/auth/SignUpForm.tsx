import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ChevronLeftIcon, EyeCloseIcon, EyeIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";
import { register, registerMerchant } from "../../utils/auth.ts";

export default function SignUpForm() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"user" | "merchant">("user");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (!isChecked) {
      setError(
        "You must agree to the Terms and Conditions and Privacy Policy.",
      );
      return;
    }
    try {
      const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
      if (!fullName || (!email && !phone) || !password) {
        setError("Please fill in all required fields.");
        return;
      }

      if (role === "merchant") {
        if (!businessName.trim()) {
          setError("Business name is required for merchant signup.");
          return;
        }

        await registerMerchant(
          fullName,
          email || "",
          password,
          phone || "",
          businessName.trim(),
          businessDescription.trim(),
          businessAddress.trim(),
        );
      } else {
        await register(fullName, email || "", password, phone || "");
      }

      setSuccess(
        role === "merchant"
          ? "Merchant registration submitted. Awaiting admin approval."
          : "Registration successful. Redirecting to sign in...",
      );
      setTimeout(() => navigate("/signin"), 1200);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    }
  };

  return (
    <div className="no-scrollbar flex w-full flex-1 flex-col overflow-y-auto px-4 py-8 sm:px-6 lg:w-1/2 lg:px-16">
      <div className="mx-auto w-full max-w-xl">
        <Link
          to="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5" />
          Back to dashboard
        </Link>
        <div className="mt-6 rounded-[28px] border border-gray-200/80 bg-white/90 p-7 shadow-[0_20px_60px_rgba(15,23,42,0.08)] backdrop-blur dark:border-gray-800 dark:bg-gray-900/90 sm:p-8">
          <Link to="/signup" className="mb-6 inline-flex items-center gap-3">
            <img
              src="/images/logo/logo.png"
              alt="Uomo logo"
              className="max-h-12 w-auto object-contain rounded-2xl border border-orange-100 bg-white p-2 shadow-sm"
            />
            <div>
              <div className="text-xs uppercase tracking-[0.28em] text-orange-600 dark:text-orange-300">
                Uomo Dashboard
              </div>
              <div className="text-lg font-semibold text-gray-900 dark:text-white/90">
                Create account
              </div>
            </div>
          </Link>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Sign Up
            </h1>
            <p className="text-sm leading-6 text-gray-500 dark:text-gray-400">
              Create a dashboard account for internal use or submit a merchant
              account for approval.
            </p>
            <div className="mt-4 inline-flex rounded-2xl border border-gray-200 bg-gray-50 p-1 text-sm dark:border-gray-800 dark:bg-gray-950">
              <button
                type="button"
                onClick={() => setRole("user")}
                className={`rounded-xl px-4 py-2 transition ${
                  role === "user"
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                Team User
              </button>
              <button
                type="button"
                onClick={() => setRole("merchant")}
                className={`rounded-xl px-4 py-2 transition ${
                  role === "merchant"
                    ? "bg-brand-600 text-white shadow-sm"
                    : "text-gray-700 dark:text-gray-300"
                }`}
              >
                Merchant
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg">
              {error}
            </div>
          )}
          {success && (
            <div className="p-3 mb-4 text-sm text-green-700 bg-green-100 rounded-lg">
              {success}
            </div>
          )}

          <div>
            <div className="mb-5 rounded-2xl border border-orange-100 bg-orange-50/70 px-4 py-3 text-sm text-orange-900 dark:border-orange-500/20 dark:bg-orange-500/10 dark:text-orange-100">
              {role === "merchant"
                ? "Merchant registrations are reviewed by admin before dashboard access is granted."
                : "Create an internal account with an email or phone number to continue."}
            </div>
            <form onSubmit={handleSubmit}>
              <div className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div className="sm:col-span-1">
                    <Label>
                      First Name<span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Enter your first name"
                      required
                    />
                  </div>
                  <div className="sm:col-span-1">
                    <Label>
                      Last Name<span className="text-error-500">*</span>
                    </Label>
                    <Input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Enter your last name"
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label>
                    Email or Phone <span className="text-error-500">*</span>
                  </Label>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <Input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                    />
                    <Input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+8801XXXXXXXXX"
                    />
                  </div>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Provide at least one contact value (email or phone).
                  </p>
                </div>

                {role === "merchant" && (
                  <div className="space-y-4">
                    <div>
                      <Label>
                        Business Name<span className="text-error-500">*</span>
                      </Label>
                      <Input
                        type="text"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        placeholder="Enter your business name"
                        required={role === "merchant"}
                      />
                    </div>
                    <div>
                      <Label>Business Description</Label>
                      <Input
                        type="text"
                        value={businessDescription}
                        onChange={(e) => setBusinessDescription(e.target.value)}
                        placeholder="What do you sell and who do you serve?"
                      />
                    </div>
                    <div>
                      <Label>Business Address</Label>
                      <Input
                        type="text"
                        value={businessAddress}
                        onChange={(e) => setBusinessAddress(e.target.value)}
                        placeholder="Business shipping address"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <Label>
                    Password<span className="text-error-500">*</span>
                  </Label>
                  <div className="relative">
                    <Input
                      placeholder="Enter your password"
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <span
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute z-30 -translate-y-1/2 cursor-pointer right-4 top-1/2"
                    >
                      {showPassword ? (
                        <EyeIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      ) : (
                        <EyeCloseIcon className="fill-gray-500 dark:fill-gray-400 size-5" />
                      )}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Checkbox
                    className="w-5 h-5"
                    checked={isChecked}
                    onChange={setIsChecked}
                  />
                  <p className="inline-block font-normal text-gray-500 dark:text-gray-400">
                    By creating an account means you agree to the{" "}
                    <span className="text-gray-800 dark:text-white/90">
                      Terms and Conditions
                    </span>
                    , and our{" "}
                    <span className="text-gray-800 dark:text-white">
                      Privacy Policy
                    </span>
                  </p>
                </div>
                <div>
                  <button
                    className="flex items-center justify-center w-full px-4 py-3 text-sm font-medium text-white transition rounded-lg bg-brand-500 shadow-theme-xs hover:bg-brand-600"
                    type="submit"
                  >
                    {role === "merchant"
                      ? "Submit Merchant Request"
                      : "Create Account"}
                  </button>
                </div>
              </div>
            </form>

            <div className="mt-5">
              <p className="text-sm font-normal text-center text-gray-700 dark:text-gray-400 sm:text-start">
                Already have an account?{" "}
                <Link
                  to="/signin"
                  className="text-brand-500 hover:text-brand-600 dark:text-brand-400"
                >
                  Return to sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
