// Circle's wallet window (user-controlled wallets). Paylight's service asks
// Circle for a challenge (create a wallet, or sign a payment); this opens
// Circle's own window where the person sets or enters their PIN. Circle's
// library is large and browser-only, so it is loaded on first use.

import { BUYER_COPY } from "@/content/buyer";

/** What Paylight's service hands the page for one challenge. */
export interface ChallengeInput {
  appId: string;
  userToken: string;
  encryptionKey: string;
  challengeId: string;
}

export interface ChallengeOutcome {
  /** e.g. "INITIALIZE", "SIGN_TYPEDDATA". */
  type: string;
  /** e.g. "COMPLETE", "IN_PROGRESS". */
  status: string;
  /** Only for signing challenges. */
  signature?: string;
}

export type CircleWalletReason =
  | "cancelled"
  | "pin_locked"
  | "wrong_pin"
  | "expired"
  | "network"
  | "window"
  | "failed";

export class CircleWalletError extends Error {
  constructor(
    message: string,
    public reason: CircleWalletReason,
    /** Circle's error code, when it gave one. */
    public code?: number,
  ) {
    super(message);
    this.name = "CircleWalletError";
  }
}

/** Circle's error codes we explain in plain words. */
const REASONS: Record<number, CircleWalletReason> = {
  155701: "cancelled",
  155119: "pin_locked",
  155120: "pin_locked",
  155112: "wrong_pin",
  155703: "wrong_pin",
  155115: "wrong_pin",
  155103: "expired",
  155104: "expired",
  155105: "expired",
  155116: "expired",
  155718: "expired",
  155719: "expired",
  155706: "network",
  155702: "window",
};

export const CIRCLE_MESSAGES: Record<CircleWalletReason, string> =
  BUYER_COPY.circle;

export function circleError(e: unknown): CircleWalletError {
  if (e instanceof CircleWalletError) return e;
  const code = (e as { code?: unknown } | null)?.code;
  const n = typeof code === "number" ? code : Number(code);
  const reason = (Number.isFinite(n) && REASONS[n]) || "failed";
  return new CircleWalletError(
    CIRCLE_MESSAGES[reason],
    reason,
    Number.isFinite(n) ? n : undefined,
  );
}

/** The parts of Circle's W3SSdk this page uses. */
export interface SdkLike {
  setAppSettings(settings: { appId: string }): void;
  setAuthentication(auth: { userToken: string; encryptionKey: string }): void;
  execute(
    challengeId: string,
    onCompleted: (
      error: { code?: number; message?: string } | undefined,
      result:
        | { type: string; status: string; data?: { signature?: string } }
        | undefined,
    ) => void,
  ): void;
}

export type SdkConstructor = new (configs: {
  appSettings: { appId: string };
}) => SdkLike;

const loadCircle: () => Promise<SdkConstructor> = () =>
  import("@circle-fin/w3s-pw-web-sdk").then(
    (m) => m.W3SSdk as unknown as SdkConstructor,
  );

export function createCircleWallet(load: () => Promise<SdkConstructor> = loadCircle) {
  let sdk: SdkLike | null = null;
  let sdkAppId: string | null = null;

  async function instance(appId: string): Promise<SdkLike> {
    if (!sdk) {
      let Sdk: SdkConstructor;
      try {
        Sdk = await load();
      } catch {
        throw new CircleWalletError(CIRCLE_MESSAGES.network, "network");
      }
      sdk = new Sdk({ appSettings: { appId } });
      sdkAppId = appId;
    } else if (sdkAppId !== appId) {
      sdk.setAppSettings({ appId });
      sdkAppId = appId;
    }
    return sdk;
  }

  /** Opens Circle's window for one challenge; resolves when it's done. */
  async function runChallenge(input: ChallengeInput): Promise<ChallengeOutcome> {
    const s = await instance(input.appId);
    s.setAuthentication({
      userToken: input.userToken,
      encryptionKey: input.encryptionKey,
    });
    return new Promise<ChallengeOutcome>((resolve, reject) => {
      try {
        s.execute(input.challengeId, (error, result) => {
          if (error) return reject(circleError(error));
          if (!result) return reject(circleError(undefined));
          if (result.status === "FAILED") {
            return reject(new CircleWalletError(CIRCLE_MESSAGES.failed, "failed"));
          }
          if (result.status === "EXPIRED") {
            return reject(new CircleWalletError(CIRCLE_MESSAGES.expired, "expired"));
          }
          const outcome: ChallengeOutcome = {
            type: result.type,
            status: result.status,
          };
          if (result.data?.signature) outcome.signature = result.data.signature;
          resolve(outcome);
        });
      } catch (e) {
        reject(circleError(e));
      }
    });
  }

  return { runChallenge };
}

const browserWallet = createCircleWallet();

/** Runs one Circle challenge in this page (create wallet, sign a payment). */
export const runChallenge = (input: ChallengeInput) =>
  browserWallet.runChallenge(input);
