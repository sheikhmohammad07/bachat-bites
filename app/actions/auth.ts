"use server";

import {
  registerAccount,
  signInWithPassword,
  signOutCurrentUser,
  type AuthActionResult,
} from "@/lib/server/auth";

/** Server Action wrapper around password sign-in for progressive forms. */
export async function signInAction(input: unknown): Promise<AuthActionResult> {
  try {
    return await signInWithPassword(input);
  } catch (error) {
    console.error("[action:signIn]", error);
    return {
      ok: false,
      error: "We couldn't sign you in just now. Please try again.",
    };
  }
}

/** Server Action wrapper around foodie/restaurant registration. */
export async function signUpAction(input: unknown): Promise<AuthActionResult> {
  try {
    return await registerAccount(input);
  } catch (error) {
    console.error("[action:signUp]", error);
    return {
      ok: false,
      error: "We couldn't create your account just now. Please try again.",
    };
  }
}

/** Server Action wrapper that clears the session cookie. */
export async function signOutAction(): Promise<{ ok: true }> {
  await signOutCurrentUser();
  return { ok: true };
}
