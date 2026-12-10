import { Suspense } from "react";
import Link from "next/link";
import DesktopNavbar from "./desktopNavbar";
import MobileNavbar from "./mobileNavbar";
import { currentUser } from "@clerk/nextjs/server";
import ModeToggle from "./modeToggle";

function Navbar() {
  return (
    <nav className="sticky top-0 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-50">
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
            <DesktopNav />
          </Suspense>
          <MobileNavbar />
        </div>
      </div>
    </nav>
  );
}

async function DesktopNav() {
  const user = await currentUser();

  return <DesktopNavbar user={user} />;
}

export default Navbar;
