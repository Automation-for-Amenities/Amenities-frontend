import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { StoreProvider } from "@/hooks/useStore";
import { Toaster } from "sonner";
import "./index.css";

// src/main.tsx — top of the file, before ReactDOM.createRoot
try {
  localStorage.removeItem("printshop.orders.v1");
} catch {}

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <StoreProvider>
      <App />
      <Toaster theme="dark" position="top-right" richColors />
    </StoreProvider>
  </React.StrictMode>
);
