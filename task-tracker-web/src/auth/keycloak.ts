// src/auth/keycloak.ts
import Keycloak from "keycloak-js";

export const keycloak = new Keycloak({
  url: import.meta.env.VITE_KC_URL,
  realm: import.meta.env.VITE_KC_REALM,
  clientId: import.meta.env.VITE_KC_CLIENT_ID,
});

export function isAdmin(): boolean {
  const roles = (keycloak.tokenParsed as any)?.realm_access?.roles as string[] | undefined;
  return !!roles?.includes("ADMIN");
}

export function username(): string {
  return ((keycloak.tokenParsed as any)?.preferred_username as string) || "";
}
