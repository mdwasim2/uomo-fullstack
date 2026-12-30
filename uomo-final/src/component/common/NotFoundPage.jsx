"use client";

import React from "react";
import allImages from "@/helper/imagesProvider";
import { Link, useNavigate } from "react-router-dom";

const NotFoundPage = () => {
  const { notFoundPage } = allImages;
  const navigate = useNavigate();

  return (
    <div
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-cover bg-center bg-no-repeat px-4"
      style={{ backgroundImage: `url(${notFoundPage})` }}
    >
      <div className="absolute inset-0 bg-white/72" />
      <div className="relative z-10 mx-auto flex w-full max-w-[640px] flex-col items-center text-center">
        <span className="texts_13_regular mb-4 inline-flex rounded-full border border-head/20 px-4 py-2 tracking-[2px] text-head uppercase">
          Error Page
        </span>
        <h1 className="font-bold text-[72px] leading-none text-head lg:text-[130px]">
          404
        </h1>
        <p className="head_26_regular pt-3 text-head">Page not found.</p>
        <p className="head_14_regular max-w-[476px] pb-8 pt-4 text-center text-head">
          Sorry, we couldn&apos;t find the page you were looking for. You can go
          back to the previous page or return home.
        </p>
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="min-w-[180px] cursor-pointer rounded bg-head px-8 py-4 text-white transition-opacity duration-300 hover:opacity-90"
          >
            Go Back
          </button>
          <Link
            to="/"
            className="min-w-[180px] rounded border border-head px-8 py-4 text-head transition-colors duration-300 hover:bg-head hover:text-white"
          >
            Back To Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
