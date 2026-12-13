import { Suspense } from "react";
import Link from "next/link";
import DesktopNavbar from "./DesktopNavbar";
import MobileNavbar from "./MobileNavbar";
import { currentUser } from "@clerk/nextjs/server";
import ModeToggle from "./ModeToggle";
import { syncUser } from "@/actions/user.action";

function Navbar() {
  return (
    <nav className="sticky top-0 w-full border-b bg-background/95 backdrop-blur supports-backdrop-filter:bg-background/60 z-50">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link
              href="/"
              className="text-xl font-bold text-primary font-mono tracking-wider"
            >
              Socially
            </Link>
          </div>

          <Suspense
            fallback={
              <div className="hidden md:flex items-center space-x-4">
                <ModeToggle />
              </div>
            }
          >
            <NavbarActions />
          </Suspense>
        </div>
      </div>
    </nav>
  );
}

async function NavbarActions() {
  const user = await currentUser();
  const dbUser = user ? await syncUser() : null;

  return (
    <>
      <DesktopNavbar user={user} profileUsername={dbUser?.username ?? null} />
      <MobileNavbar profileUsername={dbUser?.username ?? null} />
    </>
  );
}

export default Navbar;
