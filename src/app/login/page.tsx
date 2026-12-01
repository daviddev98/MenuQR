"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  Database,
  ExternalLink,
  QrCode,
  Sparkles,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LoginPage() {
  const { hydrated, currentUser, login, register, dataMode } = useApp();
  const router = useRouter();

  const [loginEmail, setLoginEmail] = useState("admin@menuqr.demo");
  const [loginPassword, setLoginPassword] = useState("demo1234");
  const [loginError, setLoginError] = useState("");

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [regError, setRegError] = useState("");

  useEffect(() => {
    if (hydrated && currentUser) {
      router.replace("/dashboard");
    }
  }, [hydrated, currentUser, router]);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = login(loginEmail, loginPassword);
    if (!res.ok) {
      setLoginError(res.error ?? "Error al iniciar sesión");
      return;
    }
    toast.success("¡Bienvenido a MenuQR Studio!");
    router.push("/dashboard");
  }

  function handleQuickDemoLogin() {
    const res = login("admin@menuqr.demo", "demo1234");
    if (res.ok) {
      toast.success("Sesión iniciada con cuenta demo (2 restaurantes listos)");
      router.push("/dashboard");
    }
  }

  function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setRegError("");
    if (regPassword.length < 6) {
      setRegError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }
    const res = register(regName, regEmail, regPassword);
    if (!res.ok) {
      setRegError(res.error ?? "No se pudo crear la cuenta.");
      return;
    }
    toast.success("Cuenta creada con tu primer restaurante listo para editar");
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-background">
      {/* Panel izquierdo editorial */}
      <div className="hidden lg:flex lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-stone-950 text-stone-100 p-12 flex-col justify-between">
        <div
          className="absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, #EA580C 0%, transparent 45%), radial-gradient(circle at 80% 80%, #0F766E 0%, transparent 45%)",
          }}
        />
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg shadow-primary/30">
              <QrCode className="size-5" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight">MenuQR Studio</span>
              <p className="text-xs text-stone-400">Menús Digitales Interactivos</p>
            </div>
          </div>
          <Badge
            variant="outline"
            className="border-stone-700 bg-stone-900/80 text-stone-200 gap-1.5"
          >
            <Database className="size-3 text-emerald-400" />
            {dataMode === "demo" ? "Modo Demo + SQL Supabase" : "Conectado a Supabase"}
          </Badge>
        </div>

        <div className="relative z-10 max-w-xl space-y-8 my-auto py-8">
          <div className="space-y-4">
            <Badge className="bg-primary/20 text-orange-300 border-primary/30 hover:bg-primary/20">
              <Sparkles className="size-3" /> Plataforma Multi-Restaurante
            </Badge>
            <h1 className="text-4xl xl:text-5xl font-bold tracking-tight leading-[1.1] text-white">
              Diseña menús digitales irresistibles y compártelos con un solo QR.
            </h1>
            <p className="text-stone-300 text-base leading-relaxed">
              Administra múltiples restaurantes desde una sola cuenta, actualiza precios y
              disponibilidad al instante, y descarga tarjetas QR listas para imprimir o
              compartir con tus clientes.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-stone-800 bg-stone-900/70 p-4 space-y-2 backdrop-blur-sm">
              <div className="size-8 rounded-lg bg-orange-500/15 text-orange-400 flex items-center justify-center">
                <Store className="size-4" />
              </div>
              <h3 className="font-semibold text-sm text-white">
                Múltiples Restaurantes
              </h3>
              <p className="text-xs text-stone-400 leading-relaxed">
                Cada negocio con su propia identidad visual, moneda, horarios y enlace
                público único.
              </p>
            </div>

            <div className="rounded-xl border border-stone-800 bg-stone-900/70 p-4 space-y-2 backdrop-blur-sm">
              <div className="size-8 rounded-lg bg-teal-500/15 text-teal-400 flex items-center justify-center">
                <UtensilsCrossed className="size-4" />
              </div>
              <h3 className="font-semibold text-sm text-white">
                Menú Interactivo con QR
              </h3>
              <p className="text-xs text-stone-400 leading-relaxed">
                Categorías, filtros dietéticos, búsqueda rápida y descarga del QR en PNG,
                SVG o tarjeta lista para mesa.
              </p>
            </div>
          </div>

          <div className="space-y-2.5 pt-2">
            {[
              "Scripts SQL normalizados (3FN) + RLS incluidos para Supabase",
              "Edición en vivo guardada en navegador para probar sin configurar servidor",
              "Vista pública móvil optimizada al escanear el código QR",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 text-sm text-stone-300">
                <CheckCircle2 className="size-4 text-emerald-400 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-stone-400 border-t border-stone-800 pt-5">
          <span>Proyecto Next.js + shadcn/ui + Supabase</span>
          <div className="flex items-center gap-4">
            <Link
              href="/menu/la-brasa-catracha"
              className="hover:text-white inline-flex items-center gap-1 transition-colors"
            >
              Demo: La Brasa Catracha <ExternalLink className="size-3" />
            </Link>
            <Link
              href="/menu/cafe-altura-masa"
              className="hover:text-white inline-flex items-center gap-1 transition-colors"
            >
              Demo: Café Altura <ExternalLink className="size-3" />
            </Link>
          </div>
        </div>
      </div>

      {/* Panel derecho de Login / Registro */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center items-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          {/* Logo móvil */}
          <div className="flex lg:hidden items-center justify-center gap-2.5 mb-2">
            <div className="size-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center">
              <QrCode className="size-5" />
            </div>
            <div>
              <p className="font-bold text-lg leading-none">MenuQR Studio</p>
              <p className="text-xs text-muted-foreground">Menús Digitales con QR</p>
            </div>
          </div>

          <Card className="border-border/80 shadow-sm">
            <CardHeader className="space-y-1 pb-4">
              <div className="flex items-center justify-between">
                <CardTitle className="text-2xl">Accede a tu panel</CardTitle>
                <Badge variant="secondary" className="text-[11px]">
                  Demo interactivo
                </Badge>
              </div>
              <CardDescription>
                Administra tus restaurantes, platillos y códigos QR desde un solo lugar.
              </CardDescription>
            </CardHeader>

            <CardContent>
              <Tabs defaultValue="login" className="w-full">
                <TabsList className="grid w-full grid-cols-2 mb-5">
                  <TabsTrigger value="login">Iniciar sesión</TabsTrigger>
                  <TabsTrigger value="register">Crear cuenta</TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="space-y-4">
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Correo electrónico</Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="tu@restaurante.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Contraseña</Label>
                      <Input
                        id="login-password"
                        type="password"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                      />
                    </div>

                    {loginError && (
                      <p className="text-xs text-destructive bg-destructive/10 rounded-md px-3 py-2">
                        {loginError}
                      </p>
                    )}

                    <Button type="submit" className="w-full" size="lg">
                      Iniciar sesión
                      <ArrowRight className="size-4" />
                    </Button>
                  </form>

                  <div className="rounded-lg border border-dashed border-primary/35 bg-primary/5 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-foreground">
                        Credenciales de prueba pre-cargadas
                      </span>
                      <Badge variant="outline" className="text-[10px] bg-background">
                        2 restaurantes
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground font-mono space-y-0.5">
                      <p>Correo: admin@menuqr.demo</p>
                      <p>Clave: demo1234</p>
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      className="w-full"
                      onClick={handleQuickDemoLogin}
                    >
                      Entrar directamente con cuenta demo
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="register" className="space-y-4">
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="reg-name">Nombre completo</Label>
                      <Input
                        id="reg-name"
                        placeholder="Ej. María López"
                        value={regName}
                        onChange={(e) => setRegName(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-email">Correo electrónico</Label>
                      <Input
                        id="reg-email"
                        type="email"
                        placeholder="maria@mirestaurante.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="reg-password">Contraseña</Label>
                      <Input
                        id="reg-password"
                        type="password"
                        placeholder="Mínimo 6 caracteres"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        required
                      />
                    </div>

                    {regError && (
                      <p className="text-xs text-destructive bg-destructive/10 rounded-md px-3 py-2">
                        {regError}
                      </p>
                    )}

                    <Button type="submit" className="w-full" size="lg">
                      Crear cuenta y comenzar
                      <ArrowRight className="size-4" />
                    </Button>
                  </form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <div className="text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              ¿Quieres ver primero cómo ven el menú tus clientes al escanear el QR?
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button variant="outline" size="sm" asChild>
                <Link href="/menu/la-brasa-catracha">
                  La Brasa Catracha <ExternalLink className="size-3" />
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link href="/menu/cafe-altura-masa">
                  Café Altura & Masa <ExternalLink className="size-3" />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
