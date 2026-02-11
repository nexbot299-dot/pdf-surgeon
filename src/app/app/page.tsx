import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import Link from "next/link";
import { Layers, Edit3, Image, ArrowRight, FormInput } from "lucide-react";

const features = [
  {
    href: "/app/merge",
    icon: Layers,
    title: "Merge PDFs",
    description: "Combine multiple PDF files into a single document",
  },
  {
    href: "/app/edit",
    icon: Edit3,
    title: "Edit Pages",
    description: "Delete or reorder pages in your PDF documents",
  },
  {
    href: "/app/convert",
    icon: Image,
    title: "Images to PDF",
    description: "Convert multiple images into a single PDF file",
  },
  {
    href: "/app/fill-form",
    icon: FormInput,
    title: "Fill Form",
    description: "Fill in PDF form fields and download the completed document",
  },
];

export default async function AppHomePage() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold mb-4">
            PDF <span className="text-[var(--primary)]">Surgeon</span>
          </h1>
          <p className="text-xl text-[var(--muted)] max-w-2xl mx-auto">
            Powerful PDF manipulation tools at your fingertips. Merge, edit, and convert your documents with precision.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Link
                key={feature.href}
                href={feature.href}
                className="card group cursor-pointer transition-all hover:border-[var(--primary)]"
              >
                <div className="flex items-center justify-center w-14 h-14 rounded-lg bg-[var(--primary)]/10 mb-4">
                  <Icon className="w-7 h-7 text-[var(--primary)]" />
                </div>
                <h2 className="text-xl font-semibold mb-2">{feature.title}</h2>
                <p className="text-[var(--muted)] mb-4">{feature.description}</p>
                <div className="flex items-center gap-2 text-[var(--primary)] group-hover:gap-3 transition-all">
                  <span>Get started</span>
                  <ArrowRight className="w-4 h-4" />
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-16 text-center">
          <p className="text-sm text-[var(--muted)]">
            All processing happens in your browser. Your files never leave your device.
          </p>
        </div>
      </div>
    </main>
  );
}
