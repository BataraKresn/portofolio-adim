"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Certification } from "@/lib/types";

type PreviewItem = {
  title: string;
  url: string;
  isPdf: boolean;
};

interface CertificationsClientProps {
  certifications: Certification[];
}

export function CertificationsClient({ certifications }: CertificationsClientProps) {
  const [preview, setPreview] = useState<PreviewItem | null>(null);

  const withPreview = useMemo(
    () =>
      certifications.map((cert) => {
        const previewUrl = cert.imageUrl || cert.credentialUrl;
        const isPdf = !!previewUrl && /\.pdf(\?|#|$)/i.test(previewUrl);
        return {
          ...cert,
          previewUrl,
          isPdf
        };
      }),
    [certifications]
  );

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2">
        {withPreview.map((cert) => (
          <article key={cert.id} className="card space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-semibold">{cert.title}</h3>
              <span className="rounded-full bg-muted px-2 py-1 text-xs uppercase">{cert.type}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {cert.issuer} • {new Date(cert.date).toLocaleDateString("id-ID")}
            </p>

            {cert.previewUrl ? (
              <button
                type="button"
                className="text-sm text-primary hover:underline"
                onClick={() =>
                  setPreview({
                    title: cert.title,
                    url: cert.previewUrl as string,
                    isPdf: cert.isPdf
                  })
                }
              >
                Preview
              </button>
            ) : null}
          </article>
        ))}
      </div>

      {preview ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-5xl rounded-xl border bg-background p-4 shadow-2xl">
            <div className="mb-3 flex items-center justify-between gap-3">
              <h4 className="text-base font-semibold">Preview: {preview.title}</h4>
              <button
                type="button"
                onClick={() => setPreview(null)}
                className="rounded-md border px-3 py-1 text-sm hover:bg-muted"
              >
                Tutup
              </button>
            </div>

            <div className="max-h-[75vh] overflow-auto rounded-lg border bg-muted/20 p-2">
              {preview.isPdf ? (
                <iframe
                  src={`${preview.url}#toolbar=0&navpanes=0&scrollbar=0&view=FitH`}
                  title={`Preview ${preview.title}`}
                  className="h-[72vh] w-full rounded bg-white"
                />
              ) : (
                <Image
                  src={preview.url}
                  alt={`Preview ${preview.title}`}
                  width={1600}
                  height={1100}
                  className="h-auto w-full rounded object-contain"
                />
              )}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
