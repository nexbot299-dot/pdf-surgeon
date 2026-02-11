import Link from "next/link";
import { FileText, Layers, Edit3, Image, Shield, Zap, Lock, ArrowRight, CheckCircle } from "lucide-react";

const features = [
  {
    icon: Layers,
    title: "Merge PDFs",
    description: "Combine multiple PDF files into a single document seamlessly",
  },
  {
    icon: Edit3,
    title: "Edit Pages",
    description: "Delete or reorder pages in your PDF documents with ease",
  },
  {
    icon: Image,
    title: "Images to PDF",
    description: "Convert multiple images into a single PDF file instantly",
  },
];

const benefits = [
  {
    icon: Lock,
    title: "100% Private",
    description: "All processing happens in your browser. Your files never leave your device.",
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "No uploads, no downloads. Process PDFs instantly on your machine.",
  },
  {
    icon: Shield,
    title: "Secure & Safe",
    description: "No servers, no storage. Your documents remain completely private.",
  },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[var(--primary)]/5 via-transparent to-[var(--primary)]/5" />

        <div className="relative max-w-6xl mx-auto px-4 py-20 md:py-32">
          <div className="text-center space-y-8">
            <div className="flex items-center justify-center gap-3 mb-6">
              <FileText className="w-12 h-12 md:w-16 md:h-16 text-[var(--primary)]" />
              <h1 className="text-5xl md:text-7xl font-bold">
                PDF <span className="text-[var(--primary)]">Surgeon</span>
              </h1>
            </div>

            <p className="text-xl md:text-2xl text-[var(--muted)] max-w-3xl mx-auto leading-relaxed">
              Professional PDF manipulation tools. Merge, edit, and convert your documents with surgical precision.
              <span className="block mt-2 text-lg">All processing happens securely in your browser.</span>
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                href="/app"
                className="btn btn-primary text-lg px-8 py-4 shadow-lg hover:shadow-xl transition-all"
              >
                Launch App
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="#features"
                className="btn btn-outline text-lg px-8 py-4"
              >
                Learn More
              </Link>
            </div>

            <div className="flex items-center justify-center gap-6 pt-8 text-sm text-[var(--muted)]">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[var(--success)]" />
                <span>No Sign Up Required</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-[var(--success)]" />
                <span>100% Free</span>
              </div>
              <div className="flex items-center gap-2 hidden sm:flex">
                <CheckCircle className="w-4 h-4 text-[var(--success)]" />
                <span>Private & Secure</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-[var(--card)]">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Powerful PDF Tools
            </h2>
            <p className="text-lg text-[var(--muted)] max-w-2xl mx-auto">
              Everything you need to work with PDFs, all in one place
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="card p-8 text-center hover:border-[var(--primary)] transition-all group"
                >
                  <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-[var(--primary)]/10 mb-6 mx-auto group-hover:scale-110 transition-transform">
                    <Icon className="w-8 h-8 text-[var(--primary)]" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-[var(--muted)]">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Why Choose PDF Surgeon?
            </h2>
            <p className="text-lg text-[var(--muted)] max-w-2xl mx-auto">
              Built with privacy and performance in mind
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;
              return (
                <div
                  key={benefit.title}
                  className="flex flex-col items-center text-center space-y-4"
                >
                  <div className="w-14 h-14 rounded-full bg-[var(--primary)]/10 flex items-center justify-center">
                    <Icon className="w-7 h-7 text-[var(--primary)]" />
                  </div>
                  <h3 className="text-xl font-semibold">{benefit.title}</h3>
                  <p className="text-[var(--muted)]">{benefit.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-[var(--card)]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to start?
          </h2>
          <p className="text-lg text-[var(--muted)] mb-8 max-w-2xl mx-auto">
            No installation required. Start working with your PDFs right now.
          </p>
          <Link
            href="/app"
            className="btn btn-primary text-lg px-10 py-4 shadow-lg hover:shadow-xl transition-all inline-flex items-center gap-2"
          >
            Launch PDF Surgeon
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] py-8">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-[var(--primary)]" />
              <span className="font-semibold">PDF Surgeon</span>
            </div>
            <p className="text-sm text-[var(--muted)]">
              © 2024 PDF Surgeon. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
