import { BellIcon, HomeIcon, UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { SignInButton, UserButton } from "@clerk/nextjs";
import type { User } from "@clerk/nextjs/server";

function DesktopNavbar({ user }: { user: User | null }) {
  return (
    <div className="hidden md:flex items-center space-x-4">
      <Button
        variant="ghost"
        className="flex items-center gap-2"
        render={<Link href="/" />}
      >
          <HomeIcon className="w-4 h-4" />
          <span className="hidden lg:inline">Home</span>
      </Button>

      {user ? (
        <>
          <Button
            variant="ghost"
            className="flex items-center gap-2"
            render={<Link href="/notifications" />}
          >
              <BellIcon className="w-4 h-4" />
              <span className="hidden lg:inline">Notifications</span>
          </Button>
          <Button
            variant="ghost"
            className="flex items-center gap-2"
            render={<Link href={`/profile/${user.username ?? user.id}`} />}
          >
              <UserIcon className="w-4 h-4" />
              <span className="hidden lg:inline">Profile</span>
          </Button>
          <UserButton />
        </>
      ) : (
        <SignInButton mode="modal">
          <Button variant="default">Sign In</Button>
        </SignInButton>
      )}
    </div>
  );
}
export default DesktopNavbar;
