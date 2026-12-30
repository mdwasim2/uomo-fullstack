"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { submitContactApi } from "@/api/apiInstans";
import { errorMessage } from "@/api/axios";
import Container from "@/component/common/Container";
import Field from "@/component/common/Field";
import SocialLinks from "@/component/common/SocialLinks";
import UnderlineLink from "@/component/layouts/home/UnderlineLink";
import { useSettings } from "@/lib/settingsContext";

const EMPTY = { name: "", email: "", message: "" };

const Contact = () => {
  const { store } = useSettings();
  const [form, setForm] = useState(EMPTY);
  const set = (key) => (event) =>
    setForm({ ...form, [key]: event.target.value });

  const mutation = useMutation({
    mutationFn: () => submitContactApi({ ...form, source: "contact-page" }),
    onSuccess: () => setForm(EMPTY),
  });

  const details = [
    store.phone && ["Call", store.phone, `tel:${store.phone}`],
    store.email && ["Write", store.email, `mailto:${store.email}`],
    store.address && ["Visit", store.address],
    store.hours && ["Hours", store.hours],
  ].filter(Boolean);

  return (
    <Container className="pb-16 pt-10 lg:pb-24 lg:pt-16">
      <h1 className="head_35_bold pb-8 text-head lg:pb-12">Contact us</h1>
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
        <div>
          {details.length > 0 && (
            <dl className="space-y-6 pb-8">
              {details.map(([label, value, href]) => (
                <div key={label}>
                  <dt className="texts_14_regular text-second">{label}</dt>
                  <dd className="whitespace-pre-line texts_18_medium text-head">
                    {href ? (
                      <a href={href} className="hover:text-red">
                        {value}
                      </a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
          <SocialLinks className="-ml-3 flex flex-wrap pb-8" />
          <p className="pb-4 texts_16_regular text-second">
            Asking about an order? Have its number ready, or check where it is.
          </p>
          <div className="flex flex-wrap gap-x-8 gap-y-3">
            <UnderlineLink to="/cart/order-tracking">
              Track an order
            </UnderlineLink>
            <UnderlineLink to="/store-locator">Find a store</UnderlineLink>
            <UnderlineLink to="/faq">FAQ</UnderlineLink>
          </div>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            mutation.mutate();
          }}
          className="space-y-5"
        >
          <h2 className="head_26_medium text-head">Send a message</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Name"
              required
              autoComplete="name"
              maxLength={120}
              value={form.name}
              onChange={set("name")}
            />
            <Field
              label="Email"
              type="email"
              required
              autoComplete="email"
              value={form.email}
              onChange={set("email")}
            />
          </div>
          <Field
            as="textarea"
            label="Message"
            required
            maxLength={5000}
            value={form.message}
            onChange={set("message")}
          />
          <p
            role="status"
            className={`texts_14_regular ${mutation.isError ? "text-red" : "text-head"}`}
          >
            {mutation.isError &&
              errorMessage(mutation.error, "Your message could not be sent.")}
            {mutation.isSuccess &&
              "Your message is sent. We will reply by email."}
          </p>
          <button
            type="submit"
            disabled={
              mutation.isPending ||
              !form.name.trim() ||
              !form.email.trim() ||
              form.message.trim().length < 10
            }
            className="btn"
          >
            Send message
          </button>
        </form>
      </div>
    </Container>
  );
};

export default Contact;
