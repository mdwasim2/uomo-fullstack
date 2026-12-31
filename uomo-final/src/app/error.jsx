"use client";

import { useEffect } from "react";
import EmptyState from "@/component/common/EmptyState";

const ErrorPage = ({ error, reset }) => {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <EmptyState
      title="This page could not be loaded"
      text="It is not you. Please try again in a moment."
      action="Try again"
      onAction={reset}
    />
  );
};

export default ErrorPage;
