"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

import { readUser } from "@/features/auth/auth-session";

export function AccountLink({ className, children }: { className?: string; children: ReactNode }) {
  const [href, setHref] = useState("/login?next=/mon-dossier");

  useEffect(() => {
    const user = readUser();
    if (user) {
      setHref(user.role === "admin" ? "/dashboard" : "/mon-dossier");
    }
  }, []);

  return <Link className={className} href={href}>{children}</Link>;
}
