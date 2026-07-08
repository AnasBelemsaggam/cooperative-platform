"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";

type Status = "checking" | "ok" | "error";

export function ApiStatus() {
  const [status, setStatus] = useState<Status>("checking");

  useEffect(() => {
    api.get<{ status: string }>("/health")
      .then(() => setStatus("ok"))
      .catch(() => setStatus("error"));
  }, []);

  const labels = { checking: "Checking the API…", ok: "PHP API connected", error: "PHP API is offline" };

  return <div className={`status status--${status}`} role="status"><span className="status-dot" />{labels[status]}</div>;
}

