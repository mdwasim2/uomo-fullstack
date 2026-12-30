"use client";

import allIcons from "@/helper/iconProvider";
import { Link, useNavigate } from "react-router-dom";
import React, { useEffect, useRef, useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import useAuthStore from "../../store/authSlice";
import { loginUser } from "../../api/apiInstans";

const Login = ({ unMount }) => {
  const { close } = allIcons;
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  //Containe er bahire click korle e cole jabe
  const navtabRef = useRef(null);
  useEffect(() => {
    const handleDocumentClick = (event) => {
      if (navtabRef.current && !navtabRef.current.contains(event.target)) {
        unMount(null);
      }
    };

    document.addEventListener("mousedown", handleDocumentClick);
    return () => {
      document.removeEventListener("mousedown", handleDocumentClick);
    };
  }, [unMount]);
  // ══ STATE ══
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});

  // ══ HANDLERS ══
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const validate = () => {
    let newErrors = {};
    if (!formData.identifier)
      newErrors.identifier = "Please enter your email or phone";
    if (!formData.password) newErrors.password = "Please enter your password";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;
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
      setTimeout(() => {
        unMount(null);
        navigate("/");
      }, 1500);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Invalid email or password";
      setErrors({ api: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div ref={navtabRef} className="w-105 h-full bg-white p-10">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <p className="texts_16_medium text-head">LOGIN</p>
        <span className="text-2xl cursor-pointer" onClick={() => unMount(null)}>
          {close}
        </span>
      </div>

      {/* Success Message */}
      {loginSuccess && (
        <div className="bg-green-50 border border-footer text-green-700 px-4 py-3 text-sm mb-5">
          ✅ Login successful! Redirecting...
        </div>
      )}

      {/* Form */}
      <div className="flex flex-col gap-y-5">
        {/* Email / Phone */}
        <div className="flex flex-col gap-1">
          <input
            type="text"
            name="identifier"
            value={formData.identifier}
            onChange={handleChange}
            placeholder="Email or phone number *"
            className="w-full border-2 border-footer px-4 py-4 texts_14_regular text-head placeholder:text-second"
          />
          {errors.identifier && (
            <span className="text-xs text-red-500">{errors.identifier}</span>
          )}
        </div>

        {/* Password */}
        <div className="flex flex-col gap-1">
          <fieldset className="border-2 border-head px-4 pt-1 pb-2 relative">
            <legend className="texts_14_regular text-head px-1">
              Password *
            </legend>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full texts_14_regular text-head bg-transparent"
            />
            <span
              className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEye /> : <FaEyeSlash />}
            </span>
          </fieldset>
          {errors.password && (
            <span className="text-xs text-red-500">{errors.password}</span>
          )}
          {errors.api && (
            <span className="text-xs text-red-500">{errors.api}</span>
          )}
        </div>

        {/* Remember & Lost password */}
        <div className="flex justify-between items-center">
          <label className="flex items-center gap-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={() => setRemember(!remember)}
              className="w-4 h-4 border border-footer accent-head cursor-pointer"
            />
            <span className="texts_14_regular text-head">Remember me</span>
          </label>
          <Link
            to="/lost-password"
            className="texts_14_regular text-head underline underline-offset-2"
          >
            Lost password?
          </Link>
        </div>

        {/* Login Button */}
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full bg-head text-white pt-5.5 pb-3.5
          hover:bg-[#DB4444] transition-all leading-6 cursor-pointer texts_14_medium disabled:opacity-50"
        >
          {isSubmitting ? "LOGGING IN..." : "LOG IN"}
        </button>

        {/* Create Account */}
        <p className="texts_14_regular text-second text-center">
          No account yet?{" "}
          <Link
            to="/login-register"
            className="text-head underline underline-offset-2"
          >
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
