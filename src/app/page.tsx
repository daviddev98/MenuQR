"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { QrCode } from "lucide-react";
import { useApp } from "@/components/providers/app-provider";

export default function HomePage() {
  const { hydrated, currentUser } = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!hydrated) return;
    if (currentUser) {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [hydrated, currentUser, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center animate-pulse">
        <QrCode className="size-5" />
      </div>
    </div>
  );
}
