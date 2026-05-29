"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Calendar, Plus, LayoutDashboard, LogOut, LogIn, Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { Avatar } from "./ui/avatar";

export default function Navbar() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  const links = [
    { href: "/", label: "Explore Events", icon: Calendar },
    ...(session
      ? [
          { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { href: "/events/new", label: "Create Event", icon: Plus },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-slate-950/70 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2 group.text-white">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary shadow-md shadow-brand-primary/20 transition-transform group-hover:scale-105">
            <Calendar className="h-5 w-5 text-white animate-pulse-slow" />
          </div>
          <span className="bg-gradient-to-r from-white via-zinc-200 to-zinc-400 bg-clip-text text-lg font-bold tracking-tight text-transparent">
            Nex<span className="text-brand-glow">Event</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          {links.map((link) => {
            const Icon = link.icon;
            const active = isActive(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-brand-glow"
                    : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          {status === "loading" ? (
            <div className="h-9 w-20 animate-pulse rounded-xl bg-zinc-850" />
          ) : session ? (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3 border-r border-zinc-800/80 pr-4">
                <Avatar name={session.user?.name} size="sm" />
                <span className="text-sm font-medium text-zinc-300">
                  {session.user?.name}
                </span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                className="text-zinc-400 hover:text-red-400 flex items-center gap-1.5"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/auth/signin">
                <Button variant="ghost" size="sm" className="flex items-center gap-1">
                  <LogIn className="h-4 w-4" />
                  Sign In
                </Button>
              </Link>
              <Link href="/auth/signup">
                <Button variant="primary" size="sm">
                  Sign Up
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-900/60 hover:text-white"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-white/5 bg-slate-950/95 px-4 pt-2 pb-6 space-y-4 animate-in fade-in duration-300">
          <div className="flex flex-col gap-3">
            {links.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl p-3 text-base font-medium transition-colors ${
                    active
                      ? "bg-brand-primary/10 text-brand-glow"
                      : "text-zinc-400 hover:bg-zinc-900/40 hover:text-zinc-100"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  {link.label}
                </Link>
              );
            })}
          </div>

          <div className="border-t border-zinc-800/80 pt-4">
            {status === "loading" ? (
              <div className="h-10 w-full animate-pulse rounded-xl bg-zinc-800" />
            ) : session ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 px-3">
                  <Avatar name={session.user?.name} size="sm" />
                  <span className="text-base font-medium text-zinc-300">
                    {session.user?.name}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  className="w-full text-zinc-400 hover:text-red-400 justify-start px-3"
                  onClick={() => signOut({ callbackUrl: "/" })}
                >
                  <LogOut className="h-5 w-5 mr-3" />
                  Sign Out
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 px-2">
                <Link href="/auth/signin" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full justify-center">
                    Sign In
                  </Button>
                </Link>
                <Link href="/auth/signup" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="primary" className="w-full justify-center">
                    Sign Up
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
