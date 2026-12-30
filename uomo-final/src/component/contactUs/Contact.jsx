"use client";

import React, { useState } from "react";
import { submitContactApi } from "@/api/apiInstans";

const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleInputChange = (field) => (event) => {
    const value = event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.name.trim()) {
      setError("Name is required");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setError("Please enter a valid email address");
      return;
    }

    if (!form.message.trim() || form.message.trim().length < 10) {
      setError("Message must be at least 10 characters");
      return;
    }

    try {
      setIsSubmitting(true);

      const response = await submitContactApi({
        name: form.name.trim(),
        email: form.email.trim(),
        message: form.message.trim(),
        source: "contact-page",
      });

      setSuccess(
        response?.message || "Your message has been sent successfully",
      );
      setForm({ name: "", email: "", message: "" });
    } catch (submitError) {
      setError(
        submitError?.response?.data?.message ||
          "Failed to send message. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="px-4 md:px-20 lg:px-0 my-15 lg:my-[96px]">
      <h3 className="text-2xl font-bold lg:head_35_bold text-head uppercase lg:ml-[495px] pb-5  pt-[80px] lg:pb-2 lg:pt-[50px]  ">
        Contact Us
      </h3>

      <div className="lg:mt-8">
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d3652.1434556075847!2d90.38051569046019!3d23.742263248988838!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3755b8b7a55cd36f%3A0xfcc5b021faff43ea!2sCreative%20IT%20Institute!5e0!3m2!1sen!2sbd!4v1773303535456!5m2!1sen!2sbd"
          width="100%"
          height="550"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
      <div className="lg:w-[930px] mx-auto mt-[50px] ">
        <div className="flex flex-col  lg:flex-row gap-x-[198px]">
          <div className="w-[282px]">
            <h4 className="head_26_medium text-head">Store in London</h4>
            <p className="texts_14_regular text-head pt-[23px]">
              1418 River Drive, Suite 35 Cottonhall, CA 9622
            </p>
            <p className="texts_14_regular text-head">United States</p>
            <p className="texts_14_regular text-head pt-[32px]">
              sale@uomo.com
            </p>
            <p className="texts_14_regular text-head">+1 246-345-0695</p>
          </div>
          <div className="w-[282px] pt-5 lg:pt-0">
            <h4 className="head_26_medium text-head">Store in Istanbul</h4>
            <p className="texts_14_regular text-head pt-[23px]">
              1418 River Drive, Suite 35 Cottonhall, CA 9622
            </p>
            <p className="texts_14_regular text-head">United States</p>
            <p className="texts_14_regular text-head pt-[32px]">
              sale@uomo.com
            </p>
            <p className="texts_14_regular text-head">+1 246-345-0695</p>
          </div>
        </div>
        <form className="space-y-3 lg:space-y-7.5" onSubmit={handleSubmit}>
          <h4 className="head_26_medium text-head mt-[62px]">Get In Touch</h4>

          {/* Floating Label Name Input */}
          <div className="input-container w-full">
            <input
              type="text"
              placeholder=" "
              className="input"
              value={form.name}
              onChange={handleInputChange("name")}
            />
            <label className="label">Name *</label>
          </div>

          {/* Email Input */}
          <div className="input-container w-full">
            <input
              type="email"
              placeholder=" "
              className="input"
              value={form.email}
              onChange={handleInputChange("email")}
            />
            <label className="label">Email address * </label>
          </div>
          {/* Review Textarea */}

          <div className="textarea-container w-full">
            <textarea
              id="message"
              placeholder=" "
              className="textarea"
              value={form.message}
              onChange={handleInputChange("message")}
            ></textarea>
            <label htmlFor="message" className="textarea-label">
              Your Message
            </label>
          </div>

          {error ? <p className="text-[13px] text-red-500">{error}</p> : null}
          {success ? (
            <p className="text-[13px] text-green-600">{success}</p>
          ) : null}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-head text-white px-10 lg:px-0 texts_14_medium h-12 lg:w-[280px] lg:h-[60px] cursor-pointer"
          >
            {isSubmitting ? "SENDING..." : "SUBMIT"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Contact;
