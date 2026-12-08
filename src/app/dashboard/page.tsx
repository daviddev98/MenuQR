"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  FolderKanban,
  Plus,
  QrCode,
  ScanLine,
  Settings,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { CreateRestaurantDialog } from "@/components/dashboard/create-restaurant-dialog";
import { useApp } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatPrice } from "@/lib/utils";

export default function DashboardOverviewPage() {
  const {
    userRestaurants,
    activeRestaurant,
    activeCategories,
    activeItems,
    activeQrConfig,
    selectRestaurant,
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="size-3 rounded-full shrink-0"
            style={{ backgroundColor: activeRestaurant.primary_color }}
          />
          <div className="min-w-0">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tighter text-foreground truncate">
              {activeRestaurant.name}
            </h2>
            <p className="mt-1.5 w-fit max-w-full break-all rounded-md border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-mono font-semibold text-foreground">
              /menu/{activeRestaurant.slug}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="outline" asChild>
            <Link href="/dashboard/configuracion">
              <Settings className="size-4" />
              Configuración
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/menu">
              <UtensilsCrossed className="size-4" />
              Editar menú
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
        <Card className="py-4 gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-0">
            <span className="text-xs font-medium text-muted-foreground">
              Platillos
            </span>
            <UtensilsCrossed className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">
              {availableCount}
              <span className="text-sm font-normal text-muted-foreground">
                /{activeItems.length}
              </span>
            </p>
          </CardContent>
        </Card>

        <Card className="py-4 gap-2">
          <CardHeader className="flex flex-row items-center justify-between pb-0">
            <span className="text-xs font-medium text-muted-foreground">
              Categorías
            </span>
            <FolderKanban className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums">
              {activeCategories.length}
            </p>
          </CardContent>
        </Card>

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
                Ver menú <ArrowUpRight className="size-3.5" />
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
                    {!item.is_available && (
                      <Badge variant="secondary" className="text-[10px] mt-0.5">
                        Agotado
                      </Badge>
                    )}
                  </div>
                  <span className="font-mono text-sm font-medium shrink-0">
                    {formatPrice(item.price, activeRestaurant.currency_symbol)}
                  </span>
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
              className="h-12 justify-start bg-card text-[15px]"
              asChild
            >
              <Link href="/dashboard/qr">
                <QrCode className="size-[18px] text-primary" />
                Descargar QR
              </Link>
            </Button>
            <Button
              variant="outline"
              className="h-12 justify-start bg-card text-[15px]"
              asChild
            >
              <Link href={`/menu/${activeRestaurant.slug}`} target="_blank">
                <ArrowUpRight className="size-[18px] text-primary" />
                Carta pública
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <CreateRestaurantDialog open={createOpen} onOpenChange={setCreateOpen} />
    </div>
  );
}
