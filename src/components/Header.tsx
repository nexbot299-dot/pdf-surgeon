"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileText, Layers, Edit3, Image, LogOut, User, FormInput } from "lucide-react";
import { createClient } from "@/lib/supabase";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/app/merge", label: "Merge PDFs", icon: Layers },
  { href: "/app/edit", label: "Edit Pages", icon: Edit3 },
  { href: "/app/convert", label: "Images to PDF", icon: Image },
  { href: "/app/fill-form", label: "Fill Form", icon: FormInput },
];

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const supabase = createClient();

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUserEmail(user?.email ?? null);
    };
    getUser();
  }, [supabase.auth]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <header className="border-b border-[var(--border)] bg-[var(--card)]">
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link href="/app" className="flex items-center gap-2 text-xl font-bold">
            <FileText className="w-6 h-6 text-[var(--primary)]" />
            PDF Surgeon
          </Link>

          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                    isActive
                      ? "bg-[var(--primary)] text-white"
                      : "hover:bg-[var(--card-hover)]"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            {userEmail && (
              <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{userEmail}</span>
              </div>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-[var(--card-hover)] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
