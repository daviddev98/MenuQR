"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  ChevronsUpDown,
  Database,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  QrCode,
  RotateCcw,
  Settings,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { CreateRestaurantDialog } from "@/components/dashboard/create-restaurant-dialog";
import { useApp } from "@/components/providers/app-provider";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  {
    label: "Resumen",
    href: "/dashboard",
    icon: LayoutDashboard,
    exact: true,
  },
  {
    label: "Editor de Menú",
    href: "/dashboard/menu",
    icon: UtensilsCrossed,
    exact: false,
  },
  {
    label: "Generador de QR",
    href: "/dashboard/qr",
    icon: QrCode,
    exact: false,
  },
  {
    label: "Configuración",
    href: "/dashboard/configuracion",
    icon: Settings,
    exact: false,
  },
  {
    label: "Mis Restaurantes",
    href: "/dashboard/restaurantes",
    icon: Store,
    exact: false,
  },
];

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const {
    hydrated,
    currentUser,
    userRestaurants,
    activeRestaurant,
    activeItems,
    selectRestaurant,
    logout,
    resetDemoData,
    dataMode,
  } = useApp();
  const pathname = usePathname();
  const router = useRouter();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  useEffect(() => {
    if (hydrated && !currentUser) {
      router.replace("/login");
    }
  }, [hydrated, currentUser, router]);

  if (!hydrated || !currentUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <div className="size-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center animate-pulse">
            <QrCode className="size-5" />
          </div>
          <p className="text-sm text-muted-foreground">Cargando panel...</p>
        </div>
      </div>
    );
  }

  function handleLogout() {
    logout();
    toast.info("Sesión cerrada");
    router.push("/login");
  }

  function handleResetDemo() {
    resetDemoData();
    toast.success("Datos de prueba restablecidos");
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      {/* Encabezado marca */}
      <div className="px-4 h-16 flex items-center justify-between border-b border-sidebar-border shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="size-9 rounded-lg bg-primary text-primary-foreground flex items-center justify-center shadow-xs">
            <QrCode className="size-5" />
          </div>
          <div className="leading-tight">
            <p className="font-bold text-sm tracking-tight">MenuQR Studio</p>
            <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
              <Database className="size-3 text-emerald-600" />
              {dataMode === "demo" ? "Modo Demo" : "Supabase"}
            </span>
          </div>
        </Link>
      </div>

      {/* Selector multi-restaurante */}
      <div className="p-3">
        <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Restaurante activo ({userRestaurants.length})
        </p>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="w-full flex items-center justify-between gap-2 rounded-lg border border-sidebar-border bg-background px-2.5 py-2 text-left hover:bg-accent/60 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className="size-8 rounded-md shrink-0 flex items-center justify-center text-white text-xs font-bold shadow-xs"
                  style={{
                    backgroundColor: activeRestaurant?.primary_color ?? "#EA580C",
                  }}
                >
                  {activeRestaurant ? getInitials(activeRestaurant.name) : "SR"}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">
                    {activeRestaurant?.name ?? "Sin restaurante"}
                  </p>
                  <p className="text-[11px] text-muted-foreground truncate font-mono">
                    {activeRestaurant ? `/menu/${activeRestaurant.slug}` : "Crea uno nuevo"}
                  </p>
                </div>
              </div>
              <ChevronsUpDown className="size-4 text-muted-foreground shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-60" align="start">
            <DropdownMenuLabel>Tus restaurantes</DropdownMenuLabel>
            {userRestaurants.map((rest) => (
              <DropdownMenuItem
                key={rest.id}
                onSelect={() => {
                  selectRestaurant(rest.id);
                  toast.success(`Cambiaste a ${rest.name}`);
                }}
                className="flex items-center justify-between gap-2 py-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="size-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: rest.primary_color }}
                  />
                  <span className="truncate font-medium">{rest.name}</span>
                </div>
                {rest.id === activeRestaurant?.id && (
                  <Check className="size-4 text-primary shrink-0" />
                )}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={() => {
                setCreateOpen(true);
                setMobileMenuOpen(false);
              }}
              className="text-primary font-medium"
            >
              <Plus className="size-4" />
              Nuevo restaurante
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Separator />

      {/* Navegación principal */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        <p className="px-2 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          Navegación
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={cn(
                "flex items-center justify-between gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="size-4 shrink-0" />
                {item.label}
              </span>
              {item.href === "/dashboard/menu" && activeRestaurant && (
                <span
                  className={cn(
                    "text-[11px] px-1.5 py-0.5 rounded-md font-mono",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {activeItems.length}
                </span>
              )}
              {item.href === "/dashboard/restaurantes" && (
                <span
                  className={cn(
                    "text-[11px] px-1.5 py-0.5 rounded-md font-mono",
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  {userRestaurants.length}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Acceso rápido al menú público */}
      {activeRestaurant && (
        <div className="px-3 pb-3">
          <div className="rounded-xl border border-sidebar-border bg-background p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold">Menú público en vivo</span>
              <Badge
                variant={activeRestaurant.is_active ? "default" : "secondary"}
                className="text-[10px] px-1.5 py-0"
              >
                {activeRestaurant.is_active ? "Activo" : "Pausado"}
              </Badge>
            </div>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Así verán tus clientes la carta digital al escanear el código QR.
            </p>
            <Button variant="outline" size="sm" className="w-full" asChild>
              <Link href={`/menu/${activeRestaurant.slug}`} target="_blank">
                Abrir menú público
                <ExternalLink className="size-3.5" />
              </Link>
            </Button>
          </div>
        </div>
      )}

      {/* Footer usuario */}
      <div className="p-3 border-t border-sidebar-border shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="w-full flex items-center gap-2.5 rounded-lg p-2 hover:bg-sidebar-accent transition-colors text-left cursor-pointer"
            >
              <Avatar className="size-8">
                <AvatarFallback className="bg-primary/15 text-primary">
                  {getInitials(currentUser.full_name)}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">
                  {currentUser.full_name}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {currentUser.email}
                </p>
              </div>
              <ChevronsUpDown className="size-4 text-muted-foreground shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" side="top">
            <DropdownMenuLabel>Cuenta demo</DropdownMenuLabel>
            <DropdownMenuItem onSelect={handleResetDemo}>
              <RotateCcw className="size-4" />
              Restablecer datos demo
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={handleLogout}>
              <LogOut className="size-4" />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );

  const currentNav =
    NAV_ITEMS.find((n) =>
      n.exact ? pathname === n.href : pathname.startsWith(n.href)
    ) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen flex bg-muted/30">
      {/* Sidebar escritorio */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-sidebar-border sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Contenido principal */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header superior */}
        <header className="sticky top-0 z-30 h-16 bg-background/85 backdrop-blur-md border-b border-border px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden shrink-0">
                  <Menu className="size-5" />
                  <span className="sr-only">Abrir menú</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-72">
                <SheetHeader className="sr-only">
                  <SheetTitle>Menú de navegación</SheetTitle>
                </SheetHeader>
                {sidebarContent}
              </SheetContent>
            </Sheet>

            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold truncate">
                {currentNav.label}
              </h1>
              {activeRestaurant && (
                <p className="text-xs text-muted-foreground truncate hidden sm:block">
                  Administrando:{" "}
                  <span className="font-medium text-foreground">
                    {activeRestaurant.name}
                  </span>
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {activeRestaurant && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  className="hidden sm:inline-flex"
                  asChild
                >
                  <Link href={`/menu/${activeRestaurant.slug}`} target="_blank">
                    Ver menú público
                    <ExternalLink className="size-3.5" />
                  </Link>
                </Button>
                <Button size="sm" asChild>
                  <Link href="/dashboard/qr">
                    <QrCode className="size-4" />
                    <span className="hidden sm:inline">Compartir QR</span>
                  </Link>
                </Button>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      <CreateRestaurantDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
