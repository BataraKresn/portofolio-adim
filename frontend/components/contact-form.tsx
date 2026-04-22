"use client";

import { FormEvent, useState } from "react";

type FormState = "idle" | "loading" | "success" | "error";

export function ContactForm() {
  const [state, setState] = useState<FormState>("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("loading");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      message: String(formData.get("message") ?? ""),
      website: String(formData.get("website") ?? "")
    };

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const json = (await res.json()) as { message?: string };

      if (!res.ok) {
        setState("error");
        setMessage(json.message ?? "Terjadi kesalahan saat mengirim pesan.");
        return;
      }

      setState("success");
      setMessage("Pesan berhasil dikirim. Terima kasih!");
      event.currentTarget.reset();
    } catch {
      setState("error");
      setMessage("Tidak bisa terhubung ke server.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="card space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-2 text-sm">
          <span>Nama</span>
          <input
            required
            name="name"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none ring-primary/20 focus:ring"
          />
        </label>

        <label className="space-y-2 text-sm">
          <span>Email</span>
          <input
            required
            type="email"
            name="email"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none ring-primary/20 focus:ring"
          />
        </label>
      </div>

      <label className="space-y-2 text-sm">
        <span>Pesan</span>
        <textarea
          required
          name="message"
          rows={5}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 outline-none ring-primary/20 focus:ring"
        />
      </label>

      <input
        type="text"
        name="website"
        autoComplete="off"
        tabIndex={-1}
        className="hidden"
        aria-hidden="true"
      />

      <button
        type="submit"
        disabled={state === "loading"}
        className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
      >
        {state === "loading" ? "Mengirim..." : "Kirim Pesan"}
      </button>

      {message ? (
        <p className={`text-sm ${state === "success" ? "text-green-500" : "text-red-500"}`}>{message}</p>
      ) : null}
    </form>
  );
}
