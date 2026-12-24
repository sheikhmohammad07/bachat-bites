import { Suspense, type ReactNode } from "react";
import { SiteHeader, type HeaderUser } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { BagDrawer, CartToast } from "@/components/bag-drawer";
import { getOptionalUser } from "@/lib/server/auth";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:font-bold focus:text-cream"
      >
        Skip to content
      </a>
      <Suspense fallback={<SiteHeader user={null} />}>
        <SiteHeaderSection />
      </Suspense>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter />
      <BagDrawer />
      <CartToast />
    </div>
  );
}

/** Reading the session cookie is request-time data, so it streams in. */
async function SiteHeaderSection() {
  const user = await getOptionalUser();
  const headerUser: HeaderUser | null = user
    ? {
        name: user.name,
        initials: user.initials,
        role: user.role,
        roleLabel: user.roleLabel,
      }
    : null;

  return <SiteHeader user={headerUser} />;
}
