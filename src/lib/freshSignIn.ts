import { ApiError } from "@/lib/linksApi";

// Changing where money goes (an Arc payout wallet) needs a Stellar sign-in
// from the last few minutes. The service says so with this code.

export const FRESH_SIGN_IN_NEEDED = "fresh_sign_in_needed";

/** The Stellar wallet didn't sign again, so nothing was changed. */
export class FreshSignInRefused extends Error {
  constructor() {
    super("The wallet didn't sign in again");
    this.name = "FreshSignInRefused";
  }
}

/**
 * Runs a call that changes where money goes. If the sign-in is too old, asks
 * the Stellar wallet to sign again, then tries once more.
 */
export async function withFreshSignIn<T>(
  call: () => Promise<T>,
  signIn: () => Promise<boolean>,
): Promise<T> {
  try {
    return await call();
  } catch (e) {
    if (!(e instanceof ApiError && e.code === FRESH_SIGN_IN_NEEDED)) throw e;
    if (!(await signIn())) throw new FreshSignInRefused();
    return call();
  }
}
