import Link from "next/link";
import { Heart } from "lucide-react";

interface FooterProps {
  github?: string;
  linkedin?: string;
  email?: string;
}

export function Footer({ github, linkedin, email }: FooterProps) {
  return (
    <footer className="border-t border-border/70 py-8">
      <div className="container-custom flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} BataraKresna-APP. Built With Love <Heart aria-hidden="true" className="inline h-4 w-4" />
        </p>

        <div className="flex items-center gap-4 text-sm">
          {github && (
            <Link className="hover:text-primary" href={github.startsWith("http") ? github : `https://github.com/${github}`}>
              GitHub
            </Link>
          )}
          {linkedin && (
            <Link
              className="hover:text-primary"
              href={linkedin.startsWith("http") ? linkedin : `https://www.linkedin.com/in/${encodeURIComponent(linkedin)}`}
            >
              LinkedIn
            </Link>
          )}
          {email && (
            <Link className="hover:text-primary" href={`mailto:${email}`}>
              Email
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
