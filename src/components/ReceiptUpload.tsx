"use client";
import { useState } from "react";
import { toast } from "sonner";

export default function ReceiptUpload({ onUploaded }: { onUploaded: (attachmentId: string, url: string) => void }) {
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    setLoading(false);
    if (!res.ok) return toast.error("Upload failed");
    const data = await res.json();
    onUploaded(data.attachment.id, data.attachment.url);
    toast.success("Uploaded receipt");
  };

  return (
    <form onSubmit={onSubmit} className="flex items-center gap-2">
      <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      <button disabled={!file || loading} className="rounded-md border px-3 py-2">{loading ? "Uploading..." : "Upload"}</button>
    </form>
  );
}


