import Link from "next/link";
import { ArrowLeftIcon, CompassIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center px-4">
      <div className="w-full max-w-lg text-center">
        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-full bg-muted">
          <CompassIcon className="size-8 text-muted-foreground" />
        </div>

        <p className="font-mono text-sm font-semibold uppercase tracking-widest text-muted-foreground">
          Error 404
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
          This page wandered off
        </h1>
        <p className="mx-auto mt-4 max-w-md text-muted-foreground">
          The page you are looking for does not exist or may have moved.
        </p>

        <Button
          size="lg"
          className="mt-8 gap-2"
          render={<Link href="/" />}
        >
          <ArrowLeftIcon className="size-4" />
          Back to home
        </Button>
      </div>
    </section>
  );
}