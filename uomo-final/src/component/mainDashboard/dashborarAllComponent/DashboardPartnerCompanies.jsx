"use client";

import React, { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createPartnerCompanyApi,
  deletePartnerCompanyApi,
  getPartnerCompaniesAdminApi,
} from "@/api/apiInstans";
import useAuthStore from "@/store/authSlice";

const initialFormData = {
  name: "",
  website: "",
  displayOrder: "0",
  isActive: true,
};

const inputClass =
  "w-full border border-[#c8dde9] px-3 py-3 text-[13px] text-head outline-none focus:border-head";

const DashboardPartnerCompanies = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const isAdmin = user?.role === "admin";

  const [formData, setFormData] = useState(initialFormData);
  const [logoFile, setLogoFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!logoFile) {
      setPreviewUrl("");
      return undefined;
    }

    const nextPreviewUrl = URL.createObjectURL(logoFile);
    setPreviewUrl(nextPreviewUrl);

    return () => {
      URL.revokeObjectURL(nextPreviewUrl);
    };
  }, [logoFile]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-partner-companies"],
    queryFn: getPartnerCompaniesAdminApi,
    enabled: isAdmin,
  });

  const createMutation = useMutation({
    mutationFn: createPartnerCompanyApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-partner-companies"] });
      queryClient.invalidateQueries({ queryKey: ["partner-companies"] });
      setFormData(initialFormData);
      setLogoFile(null);
      setMessage("Partner company created successfully");
      setError("");
    },
    onError: (mutationError) => {
      setError(
        mutationError?.response?.data?.message ||
          "Failed to create partner company",
      );
      setMessage("");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deletePartnerCompanyApi,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-partner-companies"] });
      queryClient.invalidateQueries({ queryKey: ["partner-companies"] });
      setMessage("Partner company removed successfully");
      setError("");
    },
    onError: (mutationError) => {
      setError(
        mutationError?.response?.data?.message ||
          "Failed to remove partner company",
      );
      setMessage("");
    },
  });

  const partnerCompanies = Array.isArray(data?.items) ? data.items : [];

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFileChange = (event) => {
    const nextFile = event.target.files?.[0] || null;
    setLogoFile(nextFile);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!formData.name.trim()) {
      setError("Company name is required");
      setMessage("");
      return;
    }

    if (!logoFile) {
      setError("Partner logo is required");
      setMessage("");
      return;
    }

    createMutation.mutate({
      name: formData.name,
      website: formData.website,
      displayOrder: formData.displayOrder,
      isActive: formData.isActive,
      logo: logoFile,
    });
  };

  if (!isAdmin) {
    return (
      <section className="mt-6 lg:mt-25 px-4 sm:px-6 lg:ml-5 lg:px-0">
        <div className="w-full lg:w-216.75 border border-[#f0f0f0] p-6">
          <h2 className="text-[24px] font-semibold text-head">
            Partner Companies
          </h2>
          <p className="mt-4 text-[14px] leading-6 text-second">
            Only admin users can upload and manage partner company logos.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-6 lg:mt-25 px-4 sm:px-6 lg:ml-5 lg:px-0">
      <div className="w-full lg:w-216.75">
        <div className="border border-[#f0f0f0] p-5 sm:p-6">
          <h2 className="text-[22px] font-semibold text-head sm:text-[28px]">
            Upload Partner Logo
          </h2>
          <p className="mt-2 text-[14px] leading-6 text-second">
            Add company logos for the home page Uomo section.
          </p>

          {error ? (
            <p className="mt-4 text-[13px] text-red-500">{error}</p>
          ) : null}
          {message ? (
            <p className="mt-4 text-[13px] text-green-600">{message}</p>
          ) : null}

          <form className="mt-6 grid gap-4" onSubmit={handleSubmit}>
            <input
              type="text"
              name="name"
              placeholder="Company name *"
              value={formData.name}
              onChange={handleChange}
              className={inputClass}
            />

            <input
              type="url"
              name="website"
              placeholder="Website URL"
              value={formData.website}
              onChange={handleChange}
              className={inputClass}
            />

            <input
              type="number"
              min="0"
              name="displayOrder"
              placeholder="Display order"
              value={formData.displayOrder}
              onChange={handleChange}
              className={inputClass}
            />

            <label className="flex items-center gap-3 text-[14px] text-head">
              <input
                type="checkbox"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
              />
              Show on home page
            </label>

            <div className="grid gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className={inputClass}
              />

              {previewUrl ? (
                <div className="flex h-[90px] w-full items-center justify-center rounded border border-[#f0f0f0] bg-white p-4">
                  <img
                    src={previewUrl}
                    alt="Partner logo preview"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={createMutation.isPending}
              className="w-full bg-head px-4 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {createMutation.isPending
                ? "Uploading..."
                : "Upload Partner Logo"}
            </button>
          </form>
        </div>

        <div className="mt-8 border border-[#f0f0f0] p-5 sm:p-6">
          <h3 className="text-[20px] font-semibold text-head">
            Existing Partner Logos
          </h3>

          {isLoading ? (
            <p className="mt-4 text-[14px] text-second">
              Loading partner companies...
            </p>
          ) : partnerCompanies.length === 0 ? (
            <p className="mt-4 text-[14px] text-second">
              No partner companies found.
            </p>
          ) : (
            <div className="mt-5 grid gap-4">
              {partnerCompanies.map((company) => {
                return (
                  <div
                    key={company._id}
                    className="flex flex-col gap-4 border border-[#f0f0f0] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-[72px] w-[110px] items-center justify-center rounded border border-[#f0f0f0] bg-white p-3">
                        <img
                          src={company.logoUrl}
                          alt={company.name}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>

                      <div>
                        <p className="text-[15px] font-semibold text-head">
                          {company.name}
                        </p>
                        <p className="mt-1 text-[13px] text-second">
                          Order: {company.displayOrder || 0}
                        </p>
                        <p className="mt-1 text-[13px] text-second">
                          Status: {company.isActive ? "Active" : "Hidden"}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => deleteMutation.mutate(company._id)}
                      disabled={deleteMutation.isPending}
                      className="border border-[#c32929] px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-[#c32929] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Delete
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default DashboardPartnerCompanies;
