// src/main.tsx
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { keycloak } from "./auth/keycloak";

async function start() {
  const ok = await keycloak.init({
    onLoad: "login-required",
    pkceMethod: "S256",
    checkLoginIframe: false,
  });
  if (!ok) await keycloak.login();

  // Logout’u kolayca kullanmak için window’a koy
  (window as any).keycloakLogout = () =>
    keycloak.logout({ redirectUri: window.location.origin });

  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>
  );
}

start();
