"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ExternalLink, QrCode } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LoginPage() {
  const { hydrated, currentUser, login, register } = useApp();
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

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    const res = await login(loginEmail, loginPassword);
    if (!res.ok) {
      setLoginError(res.error ?? "Error al iniciar sesión");
      return;
    }
    router.push("/dashboard");
  }

  async function handleQuickDemoLogin() {
    const res = await login("admin@menuqr.demo", "demo1234");
    if (res.ok) {
      toast.success("Sesión iniciada");
      router.push("/dashboard");
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setRegError("");
    if (regPassword.length < 6) {
      setRegError("Mínimo 6 caracteres.");
      return;
    }
    const res = await register(regName, regEmail, regPassword);
    if (!res.ok) {
      setRegError(res.error ?? "No se pudo crear la cuenta.");
      return;
    }
    toast.success("Cuenta creada");
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-muted/30">
      <div className="w-full max-w-sm space-y-6">
        <div className="flex flex-col items-center gap-2.5 text-center">
          <div className="size-11 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
            <QrCode className="size-5" />
          </div>
          <h1 className="text-xl font-semibold tracking-tight">MenuQR</h1>
        </div>

        <Card className="border-border/80 shadow-xs py-6">
          <CardContent>
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-5">
                <TabsTrigger value="login">Iniciar sesión</TabsTrigger>
                <TabsTrigger value="register">Crear cuenta</TabsTrigger>
              </TabsList>

              <TabsContent value="login" className="space-y-4">
                <form onSubmit={handleLogin} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="login-email">Correo</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="tu@correo.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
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
                    <p className="text-xs text-destructive">{loginError}</p>
                  )}

                  <Button type="submit" className="w-full">
                    Continuar
                    <ArrowRight className="size-4" />
                  </Button>
                </form>

                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="w-full text-muted-foreground"
                  onClick={handleQuickDemoLogin}
                >
                  Entrar con cuenta demo
                </Button>
              </TabsContent>

              <TabsContent value="register" className="space-y-4">
                <form onSubmit={handleRegister} className="space-y-3.5">
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-name">Nombre</Label>
                    <Input
                      id="reg-name"
                      placeholder="María López"
                      value={regName}
                      onChange={(e) => setRegName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-email">Correo</Label>
                    <Input
                      id="reg-email"
                      type="email"
                      placeholder="tu@correo.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="reg-password">Contraseña</Label>
                    <Input
                      id="reg-password"
                      type="password"
                      placeholder="••••••••"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      required
                    />
                  </div>

                  {regError && (
                    <p className="text-xs text-destructive">{regError}</p>
                  )}

                  <Button type="submit" className="w-full">
                    Crear cuenta
                    <ArrowRight className="size-4" />
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <div className="flex items-center justify-center gap-4 text-xs text-muted-foreground">
          <Link
            href="/menu/la-brasa-catracha"
            className="hover:text-foreground inline-flex items-center gap-1 transition-colors"
          >
            La Brasa Catracha <ExternalLink className="size-3" />
          </Link>
          <span className="text-border">·</span>
          <Link
            href="/menu/cafe-altura-masa"
            className="hover:text-foreground inline-flex items-center gap-1 transition-colors"
          >
            Café Altura <ExternalLink className="size-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}
