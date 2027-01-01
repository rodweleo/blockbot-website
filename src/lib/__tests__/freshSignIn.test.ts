import { describe, expect, it, vi } from "vitest";
import { ApiError } from "../linksApi";
import {
  FRESH_SIGN_IN_NEEDED,
  FreshSignInRefused,
  withFreshSignIn,
} from "../freshSignIn";

const stale = () =>
  new ApiError("Sign again", 401, FRESH_SIGN_IN_NEEDED);

describe("withFreshSignIn", () => {
  it("doesn't ask the wallet when the sign-in is recent", async () => {
    const signIn = vi.fn();
    await expect(withFreshSignIn(async () => "ok", signIn)).resolves.toBe("ok");
    expect(signIn).not.toHaveBeenCalled();
  });

  it("signs in again once, then retries", async () => {
    const call = vi.fn().mockRejectedValueOnce(stale()).mockResolvedValue("ok");
    const signIn = vi.fn().mockResolvedValue(true);
    await expect(withFreshSignIn(call, signIn)).resolves.toBe("ok");
    expect(signIn).toHaveBeenCalledTimes(1);
    expect(call).toHaveBeenCalledTimes(2);
  });

  it("stops if the wallet doesn't sign", async () => {
    const call = vi.fn().mockRejectedValue(stale());
    await expect(
      withFreshSignIn(call, async () => false),
    ).rejects.toBeInstanceOf(FreshSignInRefused);
    expect(call).toHaveBeenCalledTimes(1);
  });

  it("passes other errors through without asking the wallet", async () => {
    const signIn = vi.fn();
    const err = new ApiError("Nope", 401);
    await expect(
      withFreshSignIn(() => Promise.reject(err), signIn),
    ).rejects.toBe(err);
    expect(signIn).not.toHaveBeenCalled();
  });

  it("doesn't loop if the service still says no after signing in", async () => {
    const call = vi.fn().mockRejectedValue(stale());
    await expect(
      withFreshSignIn(call, async () => true),
    ).rejects.toBeInstanceOf(ApiError);
    expect(call).toHaveBeenCalledTimes(2);
  });
});
