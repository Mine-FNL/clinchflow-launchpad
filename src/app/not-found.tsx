import Link from "next/link";
import { Rocket } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export const metadata = {
  title: "Not found",
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b">
        <div className="container flex h-16 items-center">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <Rocket className="h-5 w-5 text-primary" />
            <span>Clinchflow Launchpad</span>
          </Link>
        </div>
      </header>
      <main className="container flex flex-1 items-center justify-center px-4 py-12">
        <div className="max-w-md text-center">
          <p className="text-sm font-medium uppercase tracking-widest text-muted-foreground">404</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Page not found</h1>
          <p className="mt-2 text-muted-foreground">
            The page you&apos;re looking for doesn&apos;t exist or has moved.
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link href="/" className={buttonVariants({ variant: "outline" })}>
              Home
            </Link>
            <Link href="/dashboard" className={buttonVariants()}>
              Dashboard
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
