"use client";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ChangePasswordSchema, ProfileSchema } from "@/lib/validators";
import { z } from "zod";
import { toast } from "sonner";

export default function SettingsPage() {
  const { data: session } = useSession();
  const profile = useForm<z.infer<typeof ProfileSchema>>({ resolver: zodResolver(ProfileSchema), defaultValues: { name: session?.user?.name ?? "" } });
  const password = useForm<z.infer<typeof ChangePasswordSchema>>({ resolver: zodResolver(ChangePasswordSchema) });

  const onSaveProfile = async (values: z.infer<typeof ProfileSchema>) => {
    const res = await fetch("/api/settings/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
    if (!res.ok) return toast.error("Failed to update profile");
    toast.success("Profile updated");
  };
  const onChangePassword = async (values: z.infer<typeof ChangePasswordSchema>) => {
    const res = await fetch("/api/settings/password", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
    if (!res.ok) return toast.error((await res.json()).error ?? "Failed");
    toast.success("Password changed");
    password.reset();
  };

  return (
    <div className="space-y-8 max-w-xl">
      <div>
        <h2 className="text-xl font-medium mb-4">Profile</h2>
        <form onSubmit={profile.handleSubmit(onSaveProfile)} className="space-y-3">
          <div>
            <label className="block text-sm mb-1">Name</label>
            <input className="w-full rounded-md border px-3 py-2 bg-transparent" {...profile.register("name")} />
          </div>
          <button className="rounded-md border px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800">Save</button>
        </form>
      </div>
      <div>
        <h2 className="text-xl font-medium mb-4">Change Password</h2>
        <form onSubmit={password.handleSubmit(onChangePassword)} className="space-y-3">
          <div>
            <label className="block text-sm mb-1">Current Password</label>
            <input type="password" className="w-full rounded-md border px-3 py-2 bg-transparent" {...password.register("currentPassword")} />
          </div>
          <div>
            <label className="block text-sm mb-1">New Password</label>
            <input type="password" className="w-full rounded-md border px-3 py-2 bg-transparent" {...password.register("newPassword")} />
          </div>
          <button className="rounded-md border px-3 py-2 hover:bg-neutral-100 dark:hover:bg-neutral-800">Change Password</button>
        </form>
      </div>
    </div>
  );
}


