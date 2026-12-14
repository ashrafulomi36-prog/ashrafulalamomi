"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { FieldDef } from "@/lib/admin/resources";
import { saveSetting, saveSingleton } from "@/app/(admin)/control-room/actions";
import { FormFields } from "./FormFields";
import { useToast } from "./ui";

export function SingletonEditor({ kind, name, fields, initial, title }: { kind: "singleton" | "setting"; name: string; fields: FieldDef[]; initial: Record<string, unknown>; title?: string }) {
  const [values, setValues] = useState<Record<string, unknown>>(initial);
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const toast = useToast();
  const router = useRouter();
  function save() {
    start(async () => {
      const r = kind === "singleton" ? await saveSingleton(name, values) : await saveSetting(name, values);
      if (!r.ok) { setError(r.error); toast(r.error, "error"); return; }
      setError(""); toast("Saved — live on the website"); router.refresh();
    });
  }
  return (
    <section className="card p-5 md:p-7">
      {title && <h2 className="font-display mb-5 text-xl">{title}</h2>}
      <FormFields fields={fields} values={values} onChange={setValues} />
      {error && <p role="alert" className="error-text mt-4">{error}</p>}
      <div className="mt-6 flex justify-end"><button className="btn btn-primary" onClick={save} disabled={pending}>{pending ? "Saving…" : "Save changes"}</button></div>
    </section>
  );
}
