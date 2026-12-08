"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Check,
  ChevronsUpDown,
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
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const NAV_ITEMS = [
  { label: "Resumen", href: "/dashboard", icon: LayoutDashboard, exact: true },
  { label: "Menú", href: "/dashboard/menu", icon: UtensilsCrossed, exact: false },
  { label: "Código QR", href: "/dashboard/qr", icon: QrCode, exact: false },
  { label: "Configuración", href: "/dashboard/configuracion", icon: Settings, exact: false },
  { label: "Restaurantes", href: "/dashboard/restaurantes", icon: Store, exact: false },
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

  const isReady = hydrated && Boolean(currentUser);

  function handleLogout() {
    logout();
    router.push("/login");
  }

  function handleResetDemo() {
    resetDemoData();
    toast.success("Datos restablecidos");
  }

  const sidebarContent = (
    <div className="flex flex-col h-full bg-primary/[0.07] dark:bg-primary/[0.06] text-sidebar-foreground">
      <div className="px-4 h-14 flex items-center border-b border-sidebar-border shrink-0">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="size-7 rounded-lg bg-primary text-primary-foreground flex items-center justify-center">
            <QrCode className="size-4" />
          </div>
          <span className="font-semibold text-sm tracking-tight">MenuQR</span>
        </Link>
      </div>

      <div className="p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="w-full flex items-center justify-between gap-2 rounded-lg border border-sidebar-border bg-background px-2.5 py-2 text-left hover:bg-sidebar-accent transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="size-2.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: activeRestaurant?.primary_color ?? "#EA580C",
                  }}
                />
                <span className="text-sm font-medium truncate">
                  {activeRestaurant?.name ?? "Sin restaurante"}
                </span>
              </div>
              <ChevronsUpDown className="size-3.5 text-muted-foreground shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="start">
            {userRestaurants.map((rest) => (
              <DropdownMenuItem
                key={rest.id}
                onSelect={() => {
                  selectRestaurant(rest.id);
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-between gap-2 py-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="size-2 rounded-full shrink-0"
                    style={{ backgroundColor: rest.primary_color }}
                  />
                  <span className="truncate">{rest.name}</span>
                </div>
                {rest.id === activeRestaurant?.id && (
                  <Check className="size-3.5 text-primary shrink-0" />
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

      <nav className="flex-1 px-3 py-1 space-y-0.5 overflow-y-auto">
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
                "flex items-center justify-between gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                isActive
                  ? "bg-background dark:bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-sm ring-1 ring-primary/20"
                  : "text-muted-foreground hover:bg-background/70 dark:hover:bg-sidebar-accent/60 hover:text-foreground"
              )}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    isActive ? "text-primary" : "text-muted-foreground"
                  )}
                />
                {item.label}
              </span>
              {item.href === "/dashboard/menu" && activeRestaurant && (
                <span className="text-xs text-muted-foreground font-mono">
                  {activeItems.length}
                </span>
              )}
              {item.href === "/dashboard/restaurantes" && (
                <span className="text-xs text-muted-foreground font-mono">
                  {userRestaurants.length}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border shrink-0">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="w-full flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-background/70 dark:hover:bg-sidebar-accent transition-colors text-left cursor-pointer"
            >
              <Avatar className="size-7">
                <AvatarFallback className="bg-muted text-foreground text-[11px]">
                  {getInitials(currentUser?.full_name ?? "")}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium truncate">
                  {currentUser?.full_name ?? ""}
                </p>
                <p className="text-[11px] text-muted-foreground truncate">
                  {currentUser?.email ?? ""}
                </p>
              </div>
              <ChevronsUpDown className="size-3.5 text-muted-foreground shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-52" align="end" side="top">
            <DropdownMenuItem onSelect={handleResetDemo}>
              <RotateCcw className="size-4" />
              Restablecer demo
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
    <div className="min-h-screen flex bg-muted/25">
      {!isReady && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
          <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center animate-pulse">
            <QrCode className="size-4" />
          </div>
        </div>
      )}

      <aside className="hidden lg:block w-60 shrink-0 border-r border-primary/15 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 bg-background/90 backdrop-blur-md border-b border-border px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden shrink-0">
                  <Menu className="size-5" />
                  <span className="sr-only">Menú</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="p-0 w-64">
                <SheetHeader className="sr-only">
                  <SheetTitle>Navegación</SheetTitle>
                </SheetHeader>
                {sidebarContent}
              </SheetContent>
            </Sheet>

            <h1 className="text-sm font-semibold truncate">{currentNav.label}</h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <ThemeToggle />
            {activeRestaurant && (
              <>
                <Button variant="outline" asChild>
                  <Link href={`/menu/${activeRestaurant.slug}`} target="_blank">
                    Ver menú
                    <ExternalLink className="size-4" />
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/dashboard/qr">
                    <QrCode className="size-4" />
                    <span className="hidden sm:inline">QR</span>
                  </Link>
                </Button>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      <CreateRestaurantDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
