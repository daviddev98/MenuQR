"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  ChevronsUpDown,
  Copy,
  FolderKanban,
  Plus,
  ScanLine,
  Settings,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { CreateRestaurantDialog } from "@/components/dashboard/create-restaurant-dialog";
import { useApp } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { formatPrice } from "@/lib/utils";

export default function DashboardOverviewPage() {
  const {
    userRestaurants,
    activeRestaurant,
    activeCategories,
    activeItems,
    activeQrConfig,
    selectRestaurant,
    updateMenuItem,
  } = useApp();

  const [createOpen, setCreateOpen] = useState(false);

  const availableCount = activeItems.filter((i) => i.is_available).length;
  const featuredItems = activeItems.filter((i) => i.is_featured).slice(0, 5);

  if (!activeRestaurant) {
    return (
      <div className="py-20 flex flex-col items-center justify-center text-center space-y-4">
        <div className="size-12 rounded-xl bg-muted flex items-center justify-center text-muted-foreground">
          <Store className="size-5" />
        </div>
        <h2 className="text-lg font-semibold">Sin restaurantes</h2>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          Nuevo restaurante
        </Button>
        <CreateRestaurantDialog open={createOpen} onOpenChange={setCreateOpen} />
      </div>
    );
  }

  async function handleCopyMenuLink() {
    if (!activeRestaurant) return;
    const url = `${window.location.origin}/menu/${activeRestaurant.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Enlace copiado");
    } catch {
      toast.error("No se pudo copiar el enlace");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="size-3 rounded-full shrink-0"
            style={{ backgroundColor: activeRestaurant.primary_color }}
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2 min-w-0">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-1.5 min-w-0 rounded-md -mx-1 px-1 hover:bg-muted/60 transition-colors cursor-pointer"
                    title="Cambiar de restaurante"
                  >
                    <h2 className="text-xl font-semibold tracking-tight truncate">
                      {activeRestaurant.name}
                    </h2>
                    <ChevronsUpDown className="size-4 text-muted-foreground shrink-0" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-60" align="start">
                  {userRestaurants.map((rest) => (
                    <DropdownMenuItem
                      key={rest.id}
                      onSelect={() => selectRestaurant(rest.id)}
                      className="flex items-center justify-between gap-2 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="size-2 rounded-full shrink-0"
                          style={{ backgroundColor: rest.primary_color }}
                        />
                        <span className="truncate">{rest.name}</span>
                      </div>
                      {rest.id === activeRestaurant.id && (
                        <Check className="size-3.5 text-primary shrink-0" />
                      )}
                    </DropdownMenuItem>
                  ))}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => setCreateOpen(true)}
                    className="text-primary font-medium"
                  >
                    <Plus className="size-4" />
                    Nuevo restaurante
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              {activeRestaurant.is_active ? (
                <Badge
                  variant="outline"
                  className="text-[10px] gap-1 border-emerald-500/30 text-emerald-700 dark:text-emerald-400 shrink-0"
                  title="La carta está publicada y visible al público"
                >
                  <span className="size-1.5 rounded-full bg-emerald-500" />
                  Visible al público
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="text-[10px] gap-1 text-muted-foreground shrink-0"
                  title="La carta no está visible al público"
                >
                  <span className="size-1.5 rounded-full bg-muted-foreground" />
                  Oculto
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1 min-w-0">
              <p className="text-xs text-muted-foreground font-mono truncate">
                /menu/{activeRestaurant.slug}
              </p>
              <Button
                variant="ghost"
                size="icon"
                className="size-6 text-muted-foreground shrink-0"
                onClick={handleCopyMenuLink}
                title="Copiar enlace del menú"
              >
                <Copy className="size-3" />
                <span className="sr-only">Copiar enlace del menú</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Link href="/dashboard/menu" className="group">
          <Card className="py-4 gap-2 h-full transition-colors group-hover:border-primary/40 group-hover:bg-muted/30">
            <CardHeader className="flex flex-row items-center justify-between pb-0">
              <span className="text-xs font-medium text-muted-foreground">
                Platillos
              </span>
              <UtensilsCrossed className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex items-end justify-between gap-2">
              <p className="text-2xl font-semibold tabular-nums">
                {availableCount}
                <span className="text-sm font-normal text-muted-foreground">
                  /{activeItems.length}
                </span>
              </p>
              <ArrowUpRight className="size-4 text-muted-foreground transition-all group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/menu" className="group">
          <Card className="py-4 gap-2 h-full transition-colors group-hover:border-primary/40 group-hover:bg-muted/30">
            <CardHeader className="flex flex-row items-center justify-between pb-0">
              <span className="text-xs font-medium text-muted-foreground">
                Categorías
              </span>
              <FolderKanban className="size-4 text-muted-foreground" />
            </CardHeader>
            <CardContent className="flex items-end justify-between gap-2">
              <p className="text-2xl font-semibold tabular-nums">
                {activeCategories.length}
              </p>
              <ArrowUpRight className="size-4 text-muted-foreground transition-all group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </CardContent>
          </Card>
        </Link>

        <Card className="py-4 gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-0">
            <span className="text-xs font-medium text-muted-foreground">
              Escaneos QR
            </span>
            <ScanLine className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">
              {activeQrConfig?.scan_count ?? 0}
            </p>
          </CardContent>
        </Card>

        <Card className="py-4 gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-0">
            <span className="text-xs font-medium text-muted-foreground">
              Restaurantes
            </span>
            <Store className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">
              {userRestaurants.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-7 py-5 gap-4">
          <CardHeader className="flex flex-row items-center justify-between pb-0">
            <CardTitle className="text-sm font-semibold">Destacados</CardTitle>
            <Button variant="ghost" size="sm" className="h-7 text-xs" asChild>
              <Link href="/dashboard/menu">
                Gestionar platillos <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {featuredItems.length === 0 ? (
              <div className="rounded-lg border border-dashed py-8 text-center">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/dashboard/menu">Agregar platillos destacados</Link>
                </Button>
              </div>
            ) : (
              featuredItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border border-border/70 p-2.5 hover:bg-muted/30 transition-colors"
                >
                  <div className="size-11 rounded-md overflow-hidden bg-muted shrink-0">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="size-full flex items-center justify-center text-muted-foreground">
                        <UtensilsCrossed className="size-4" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    <span className="font-mono text-xs text-muted-foreground">
                      {formatPrice(item.price, activeRestaurant.currency_symbol)}
                    </span>
                  </div>
                  <label
                    className="inline-flex items-center gap-2 text-xs cursor-pointer shrink-0"
                    title={
                      item.is_available
                        ? "Marcar como agotado"
                        : "Marcar como disponible"
                    }
                  >
                    <span
                      className={
                        item.is_available
                          ? "text-muted-foreground"
                          : "font-medium text-destructive"
                      }
                    >
                      {item.is_available ? "Disponible" : "Agotado"}
                    </span>
                    <Switch
                      checked={item.is_available}
                      onCheckedChange={(checked) =>
                        updateMenuItem(item.id, { is_available: checked })
                      }
                    />
                  </label>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-5 space-y-4">
          <Card className="py-5 gap-4">
            <CardHeader className="flex flex-row items-center justify-between pb-0">
              <CardTitle className="text-sm font-semibold">
                Restaurantes
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs"
                onClick={() => setCreateOpen(true)}
              >
                <Plus className="size-3.5" /> Nuevo
              </Button>
            </CardHeader>
            <CardContent className="space-y-1.5">
              {userRestaurants.map((rest) => {
                const isSelected = rest.id === activeRestaurant.id;
                return (
                  <button
                    key={rest.id}
                    type="button"
                    onClick={() => selectRestaurant(rest.id)}
                    className={`w-full flex items-center justify-between gap-3 rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary/40 bg-primary/5"
                        : "border-transparent hover:bg-muted/60"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="size-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: rest.primary_color }}
                      />
                      <span className="text-sm font-medium truncate">
                        {rest.name}
                      </span>
                    </div>
                    {isSelected && (
                      <Badge variant="secondary" className="text-[10px] shrink-0">
                        Activo
                      </Badge>
                    )}
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              className="h-11 justify-start bg-card"
              asChild
            >
              <Link href="/dashboard/menu">
                <UtensilsCrossed className="size-4 text-primary" />
                Editar menú
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-11 justify-start bg-card"
              asChild
            >
              <Link href="/dashboard/configuracion">
                <Settings className="size-4 text-primary" />
                Configuración
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <CreateRestaurantDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
