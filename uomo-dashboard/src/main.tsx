import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { AxiosError } from "axios";
import "@fontsource-variable/jost";
import "./index.css";
import App from "./App";
import { ConfirmProvider } from "./components/Dialog";
import { Toaster } from "./components/toast";
import { AuthProvider } from "./lib/auth";

const client = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 15_000,
      // Asking again does not change "not found" or "not allowed"
      retry: (count, error) =>
        count < 2 && ((error as AxiosError).response?.status ?? 500) >= 500,
    },
  },
});

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <AuthProvider>
        <ConfirmProvider>
          <App />
          <Toaster />
        </ConfirmProvider>
      </AuthProvider>
    </QueryClientProvider>
  </StrictMode>,
);
