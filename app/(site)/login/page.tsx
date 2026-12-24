import type { Metadata } from "next";
import { AuthBrandPanel } from "@/components/auth-brand-panel";
import { SignInForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Sign in - Bachat Bites",
  description:
    "Sign in to Bachat Bites to rescue fresh surplus food across Karachi, manage your kitchen's listings or run the marketplace admin console.",
};

type LoginPageProps = {
  searchParams: Promise<{ role?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const roleValue = Array.isArray(params.role) ? params.role[0] : params.role;
  const initialRole =
    roleValue === "restaurant" || roleValue === "admin" || roleValue === "foodie"
      ? roleValue
      : undefined;

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-0 opacity-40"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-saffron/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-leaf/20 blur-3xl"
      />

      <div className="wrap relative py-12 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-stretch gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-10">
          <div className="hidden lg:block">
            <AuthBrandPanel
              badge="Welcome back"
              title={
                <>
                  Good food,{" "}
                  <span className="text-saffron">half the price.</span>
                </>
              }
              description="Sign in to rescue today's surplus from Karachi's best kitchens, track your pickups or run your workspace. One login, three worlds."
              highlights={[
                {
                  title: "Foodies",
                  body: "Browse live boxes, reserve in seconds and collect with your pickup code.",
                },
                {
                  title: "Restaurant partners",
                  body: "List extra trays, manage orders and watch tonight's payouts roll in.",
                },
                {
                  title: "Super admin",
                  body: "Verify kitchens, monitor live orders and settle payouts across Karachi.",
                },
              ]}
            />
          </div>

          <SignInForm initialRole={initialRole} />
        </div>
      </div>
    </div>
  );
}
