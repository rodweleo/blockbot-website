// Public settings (API address, network, WalletConnect ID) read when the site runs, not when it is
// built, so one image serves approval and production. The root layout writes them on the <html>
// element (publicEnvAttribute). The browser parses that tag before any script runs, so code that
// reads a setting the moment it loads still sees it. While rendering, the server reads its own
// environment.

export const PUBLIC_ENV_KEYS = [
  "NEXT_PUBLIC_LINKS_API_URL",
  "NEXT_PUBLIC_STELLAR_NETWORK",
  "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID",
] as const;
export type PublicEnvKey = (typeof PUBLIC_ENV_KEYS)[number];
export type PublicEnv = Partial<Record<PublicEnvKey, string>>;
type Env = Record<string, string | undefined>;

/** The attribute on <html> that carries the settings. */
export const PUBLIC_ENV_ATTRIBUTE = "data-paylight-env";

// Written out so `next dev` and hosts that build per environment keep working as before.
const BUILT: Env = {
  NEXT_PUBLIC_LINKS_API_URL: process.env.NEXT_PUBLIC_LINKS_API_URL,
  NEXT_PUBLIC_STELLAR_NETWORK: process.env.NEXT_PUBLIC_STELLAR_NETWORK,
  NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID: process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID,
};

const present = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : undefined);

function pick(source: Record<string, unknown>): PublicEnv {
  const values: PublicEnv = {};
  for (const key of PUBLIC_ENV_KEYS) {
    const value = present(source[key]);
    if (value) values[key] = value;
  }
  return values;
}

/** The value for PUBLIC_ENV_ATTRIBUTE: only the public keys. React escapes it as an attribute. */
export function publicEnvAttribute(env: Env = process.env): string {
  return JSON.stringify(pick(env));
}

export function parsePublicEnv(attribute: string | null | undefined): PublicEnv {
  if (!attribute) return {};
  try {
    const parsed: unknown = JSON.parse(attribute);
    return parsed && typeof parsed === "object" ? pick(parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

let fromPage: PublicEnv | undefined;
function pageEnv(): PublicEnv {
  if (typeof document === "undefined") return {};
  fromPage ??= parsePublicEnv(document.documentElement.getAttribute(PUBLIC_ENV_ATTRIBUTE));
  return fromPage;
}

export function readPublicEnv(
  key: PublicEnvKey,
  page: PublicEnv = pageEnv(),
  env: Env = process.env,
): string | undefined {
  // env[key] is a lookup by name, which the build leaves alone: on the server it is the live value.
  return present(page[key]) ?? present(env[key]) ?? present(BUILT[key]);
}
