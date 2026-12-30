"use client";

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import useAuthStore from "../../../store/authSlice";
import { loginUser, registerUser } from "../../../api/apiInstans";

const RegiLog = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [activeTab, setActiveTab] = useState("login");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ══ LOGIN STATE ══
  const [formData, setFormData] = useState({ identifier: "", password: "" });
  const [showpassword, setShowPassword] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  const [remember, setRemember] = useState(false);

  const loginInputs = [
    {
      id: 1,
      name: "identifier",
      type: "text",
      placeholder: "Email or phone number ",
    },
    {
      id: 2,
      name: "password",
      type: showpassword ? "text" : "password",
      placeholder: "Password ",
    },
  ];

  const handleLoginChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const Validate = () => {
    let newErrors = {};
    if (!formData.identifier)
      newErrors.identifier = "Please enter your email or phone";
    if (!formData.password) newErrors.password = "Please enter your password";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLoginSubmit = async () => {
    if (!Validate()) return;
    setIsSubmitting(true);
    try {
      const data = await loginUser({
        identifier: formData.identifier,
        password: formData.password,
      });
      setErrors({});
      setLoginSuccess(true);
      setAuth({
        user: {
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          role: data.role,
        },
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      setTimeout(() => navigate("/"), 1500);
    } catch (err) {
      const msg =
        err?.response?.data?.message || err?.message || "Invalid credentials";
      setErrors({ api: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  // ══ REGISTER STATE ══
  const [formdata, setFormdata] = useState({
    name: "",
    email: "",
    password: "",
    confirmpassword: "",
  });
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [Success, setSuccess] = useState(false);
  const [regErrors, setRegErrors] = useState({});

  const registerInputs = [
    { id: 1, name: "name", type: "text", placeholder: "Username" },
    { id: 2, name: "email", type: "text", placeholder: "Email address *" },
    {
      id: 3,
      name: "password",
      type: showRegPassword ? "text" : "password",
      placeholder: "Password ",
    },
    {
      id: 4,
      name: "confirmpassword",
      type: showConfirmPassword ? "text" : "password",
      placeholder: "Confirm Password ",
    },
  ];

  const handleRegChange = (e) => {
    const { name, value } = e.target;
    setFormdata({ ...formdata, [name]: value });
  };

  const validate = () => {
    let newErrors = {};
    const gmailregex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    const passregex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{}|\\:;"'<>,.?\/])(?=.{8,}).*$/;

    if (!formdata.name) newErrors.name = "Please enter your name";
    if (!formdata.email) newErrors.email = "Please enter your email";
    else if (!gmailregex.test(formdata.email))
      newErrors.email = "Please enter a valid email";
    if (!formdata.password) newErrors.password = "Please enter your password";
    else if (!passregex.test(formdata.password))
      newErrors.password =
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character";
    if (!formdata.confirmpassword)
      newErrors.confirmpassword = "Please enter confirm password";
    else if (
      !newErrors.password &&
      formdata.password !== formdata.confirmpassword
    )
      newErrors.confirmpassword = "Password and confirm password do not match";

    setRegErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleRegSubmit = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const data = await registerUser({
        name: formdata.name,
        email: formdata.email,
        password: formdata.password,
      });
      setAuth({
        user: {
          id: data.id,
          name: data.name,
          email: data.email,
          phone: data.phone,
          role: "user",
        },
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
      setSuccess(true);
      setFormdata({
        name: "",
        email: "",
        password: "",
        confirmpassword: "",
      });
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Something went wrong. Please try again.";
      if (
        msg.toLowerCase().includes("email") ||
        msg.toLowerCase().includes("duplicate")
      ) {
        setRegErrors({ email: "This email is already registered." });
      } else {
        setRegErrors({ api: msg });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (Success) {
      setTimeout(() => {
        setSuccess(false);
        navigate("/");
      }, 2000);
    }
  }, [Success]);

  const switchTab = (tab) => {
    setActiveTab(tab);
    setErrors({});
    setRegErrors({});
    setLoginSuccess(false);
    setSuccess(false);
  };

  return (
    <>
      <section>
        <div className="container pt-43 pb-25">
          <div className=" px-5 max-w-162.75 mx-auto">
            {/* ── Tabs ── */}
            <div className="flex justify-center gap-10 mb-10">
              <button
                onClick={() => switchTab("login")}
                className={`texts_16_medium text-head tracking-widest transition-all relative
      after:absolute after:content-[''] after:h-0.5 after:bg-head after:-bottom-0.5 after:left-0 after:duration-500 after:ease-in-out cursor-pointer
      ${
        activeTab === "login"
          ? "after:w-full"
          : "opacity-40 after:w-0 hover:opacity-100 hover:after:w-full"
      }`}
              >
                LOGIN
              </button>
              <button
                onClick={() => switchTab("register")}
                className={`texts_16_medium text-head pb-0.5 tracking-widest transition-all relative
      after:absolute after:content-[''] after:h-0.5 after:bg-head after:-bottom-0.5 after:left-0 after:duration-500 after:ease-in-out cursor-pointer
      ${
        activeTab === "register"
          ? "after:w-full"
          : "opacity-40 after:w-0 hover:opacity-100 hover:after:w-full"
      }`}
              >
                REGISTER
              </button>
            </div>

            {/* ══ LOGIN FORM ══ */}
            {activeTab === "login" && (
              <div className="flex flex-col">
                {loginSuccess && (
                  <div className="bg-green-50 border border-footer text-green-700 px-4 py-3 text-sm mb-5">
                    ✅ Login successful! Redirecting...
                  </div>
                )}

                {/* Username field */}
                {loginInputs.map((input, index) => (
                  <div
                    key={input.id}
                    className={`flex flex-col gap-1 ${
                      index === 0 ? "mb-7.5" : "mb-4.25"
                    }`}
                  >
                    <div className="relative border border-footer focus-within:border-black transition-colors">
                      <label className="absolute -top-2.5 left-3 bg-white px-1 leading-6 text-[14px] text-head">
                        {input.placeholder}{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      <input
                        type={
                          input.name === "password"
                            ? showpassword
                              ? "text"
                              : "password"
                            : input.type
                        }
                        name={input.name}
                        placeholder=""
                        value={formData[input.name]}
                        onChange={handleLoginChange}
                        className="w-full px-4 py-4 text-sm text-head outline-none placeholder-second bg-transparent"
                      />
                      {input.name === "password" && (
                        <span
                          className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
                          onClick={() => setShowPassword(!showpassword)}
                        >
                          {showpassword ? <FaEye /> : <FaEyeSlash />}
                        </span>
                      )}
                    </div>
                    {errors[input.name] && (
                      <span className="text-xs text-red-500">
                        {errors[input.name]}
                      </span>
                    )}
                  </div>
                ))}

                {errors.api && (
                  <span className="text-xs text-red-500 mb-2">
                    {errors.api}
                  </span>
                )}

                {/* Remember & Lost password */}
                <div className="flex justify-between items-center mb-6.5">
                  <label className="flex items-center gap-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={remember}
                      onChange={() => setRemember(!remember)}
                      className="w-4 h-4 border border-footer accent-head cursor-pointer"
                    />
                    <span className="texts_14_regular text-head">
                      Remember me
                    </span>
                  </label>
                  <Link
                    to="/lost-password"
                    className="texts_14_regular text-head underline underline-offset-2"
                  >
                    Lost password?
                  </Link>
                </div>

                {/* LOG IN button  */}
                <button
                  onClick={handleLoginSubmit}
                  disabled={isSubmitting}
                  className="w-full bg-head text-white pt-5.5 pb-3.5 text-[14px] font-medium
          hover:bg-[#DB4444] transition-all leading-6 mb-6 disabled:opacity-50"
                >
                  {isSubmitting ? "LOGGING IN..." : "LOG IN"}
                </button>

                <p className="text-center text-sm text-gray-500">
                  No account yet?{" "}
                  <span
                    onClick={() => switchTab("register")}
                    className="text-black font-semibold underline cursor-pointer"
                  >
                    Create Account
                  </span>
                </p>
              </div>
            )}

            {/* ══ REGISTER FORM ══ */}
            {activeTab === "register" && (
              <div className="flex flex-col">
                {Success && (
                  <div className="bg-green-50 border border-footer text-green-700 px-4 py-3 text-sm">
                    ✅ Account created successfully! Redirecting...
                  </div>
                )}

                {registerInputs.map((input, index) => (
                  <div
                    key={input.id}
                    className={`flex flex-col gap-1 ${
                      index === 0
                        ? "mb-7.25"
                        : index === 1
                          ? "mb-7.5"
                          : "mb-7.5"
                    }`}
                  >
                    <div
                      className={`relative ${
                        input.name === "password" ||
                        input.name === "confirmpassword"
                          ? "border border-footer focus-within:border-black transition-colors"
                          : ""
                      }`}
                    >
                      {(input.name === "password" ||
                        input.name === "confirmpassword") && (
                        <label className="absolute -top-2.5 left-3 bg-white px-1 leading-6 text-[14px] text-head">
                          {input.placeholder}{" "}
                          <span className="text-red-500">*</span>
                        </label>
                      )}
                      <input
                        type={input.type}
                        name={input.name}
                        placeholder={input.placeholder}
                        value={formdata[input.name]}
                        onChange={handleRegChange}
                        className={`w-full px-4 py-4 text-sm text-gray-700 outline-none placeholder-gray-400 transition-colors ${
                          input.name === "password" ||
                          input.name === "confirmpassword"
                            ? "bg-transparent border-0"
                            : "border border-footer focus:border-black"
                        }`}
                      />
                      {input.name === "password" && (
                        <span
                          className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
                          onClick={() => setShowRegPassword(!showRegPassword)}
                        >
                          {showRegPassword ? <FaEye /> : <FaEyeSlash />}
                        </span>
                      )}
                      {input.name === "confirmpassword" && (
                        <span
                          className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
                          onClick={() =>
                            setShowConfirmPassword(!showConfirmPassword)
                          }
                        >
                          {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
                        </span>
                      )}
                    </div>
                    {regErrors[input.name] && (
                      <span className="text-xs text-red-500">
                        {regErrors[input.name]}
                      </span>
                    )}
                  </div>
                ))}

                {regErrors.api && (
                  <span className="text-xs text-red-500">{regErrors.api}</span>
                )}

                <p className="text-sm text-gray-500 leading-relaxed">
                  Your personal data will be used to support your experience
                  throughout this website, to manage access to your account, and
                  for other purposes described in our{" "}
                  <a href="/privacy-policy" className="text-black underline">
                    privacy policy
                  </a>
                  .
                </p>

                <button
                  onClick={handleRegSubmit}
                  disabled={isSubmitting}
                  className="w-full bg-head text-white pt-5.5 pb-3.5 text-[14px] font-medium
          hover:bg-[#DB4444] transition-all leading-6 mt-3.5 mb-6 disabled:opacity-50"
                >
                  {isSubmitting ? "CREATING ACCOUNT..." : "REGISTER"}
                </button>

                <p className="text-center text-sm text-gray-500">
                  Already have an account?{" "}
                  <span
                    onClick={() => switchTab("login")}
                    className="text-black font-semibold underline cursor-pointer"
                  >
                    Log In
                  </span>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

export default RegiLog;
