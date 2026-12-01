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
    <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background">
      <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center animate-pulse">
        <QrCode className="size-6" />
      </div>
      <p className="text-sm text-muted-foreground">Cargando MenuQR Studio...</p>
    </div>
  );
}
