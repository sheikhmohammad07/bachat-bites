"use server";

import { subscribeToNewsletter } from "@/lib/server/newsletter";

export type NewsletterActionState = {
  status: "idle" | "success" | "error";
  message: string;
};

/** Server Action for the footer newsletter form (via `useActionState`). */
export async function subscribeNewsletterAction(
  _previousState: NewsletterActionState,
  formData: FormData,
): Promise<NewsletterActionState> {
  const rawEmail = formData.get("email");

  if (typeof rawEmail !== "string" || rawEmail.trim() === "") {
    return { status: "error", message: "Please enter a valid email address." };
  }

  try {
    const result = await subscribeToNewsletter(rawEmail);

    if (!result.ok) {
      return { status: "error", message: result.error };
    }

    return {
      status: "success",
      message: result.alreadySubscribed
        ? "You’re already on the list — watch your inbox for fresh drops."
        : "Shukriya! You’re on the list — watch your inbox for fresh drops.",
    };
  } catch (error) {
    console.error("[action:subscribeNewsletter]", error);
    return {
      status: "error",
      message:
        "We couldn’t save your email just now. Please try again in a moment.",
    };
  }
}
