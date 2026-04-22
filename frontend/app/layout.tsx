import type { Metadata } from "next";
import "./globals.css";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { getProfile } from "@/lib/strapi";

export const metadata: Metadata = {
  metadataBase: new URL("https://adimas-portfolio.vercel.app"),
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
    apple: "/favicon.svg"
  },
  title: {
    default: "Adimas Prayoga Pangestu | System Administrator",
    template: "%s | Adimas Prayoga Pangestu"
  },
  description:
    "Portofolio modern Adimas Prayoga Pangestu, System Administrator / DevOps Engineer Enthusiast dari Indonesia.",
  openGraph: {
    title: "Adimas Prayoga Pangestu | System Administrator",
    description:
      "5+ tahun pengalaman di Linux, VMware, Cloud, Docker, Kubernetes, Monitoring, dan Networking.",
    url: "https://adimas-portfolio.vercel.app",
    siteName: "Adimas Portfolio",
    type: "website"
  },
  alternates: {
    canonical: "/"
  }
};

export default async function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const profile = await getProfile().catch(() => null);

  return (
    <html lang="id" suppressHydrationWarning>
      <body className="min-h-screen flex flex-col">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <Navbar />
          <main className="container-custom flex-1 py-8 md:py-10">{children}</main>
          <Footer github={profile?.github} linkedin={profile?.linkedin} email={profile?.email} />
        </ThemeProvider>
      </body>
    </html>
  );
}
