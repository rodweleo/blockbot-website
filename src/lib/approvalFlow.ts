// "Approve and pay": ask the service to prepare the payment (it builds the
// exact payment itself, from its own order record), let the person sign it
// with their PIN in Circle's window, then hand the signature back so the
// service can check it and pay the store. No step is skipped or reordered.

import type { BuyerApi, FinishResult } from "@/lib/buyerApi";
import {
  CircleWalletError,
  type ChallengeInput,
  type ChallengeOutcome,
} from "@/lib/circleWallet";
import { BUYER_COPY } from "@/content/buyer";

export type PayStep = "starting" | "pin" | "finishing";

export interface PayDeps {
  api: Pick<BuyerApi, "startApproval" | "finishApproval">;
  runChallenge: (input: ChallengeInput) => Promise<ChallengeOutcome>;
  onStep?: (step: PayStep) => void;
}

export async function approveAndPay(
  approvalId: string,
  { api, runChallenge, onStep }: PayDeps,
): Promise<FinishResult> {
  onStep?.("starting");
  const challenge = await api.startApproval(approvalId);
  onStep?.("pin");
  const outcome = await runChallenge(challenge);
  if (!outcome.signature) {
    throw new CircleWalletError(BUYER_COPY.circle.failed, "failed");
  }
  onStep?.("finishing");
  return api.finishApproval(approvalId, outcome.signature);
}

/** What to tell the person when a step fails. */
export function payErrorText(e: unknown): string {
  if (e instanceof CircleWalletError) return e.message;
  if (e instanceof Error && e.message) return e.message;
  return BUYER_COPY.genericError;
}

export interface WalletDeps {
  api: Pick<BuyerApi, "createWallet">;
  runChallenge: (input: ChallengeInput) => Promise<ChallengeOutcome>;
}

/**
 * Creates the buyer's wallet: the service starts it, the person sets a PIN in
 * Circle's window. Circle finishes in the background, so poll the wallet
 * afterwards. Resolves false if a wallet already exists (nothing to do).
 */
export async function createWallet({
  api,
  runChallenge,
}: WalletDeps): Promise<boolean> {
  let challenge: ChallengeInput;
  try {
    challenge = await api.createWallet();
  } catch (e) {
    if ((e as { code?: string })?.code === "wallet_exists") return false;
    throw e;
  }
  await runChallenge(challenge);
  return true;
}
