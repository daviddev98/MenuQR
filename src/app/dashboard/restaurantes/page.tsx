"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ExternalLink,
  Plus,
  QrCode,
  Settings,
  Store,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { CreateRestaurantDialog } from "@/components/dashboard/create-restaurant-dialog";
import { useApp } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Restaurant } from "@/lib/types";

export default function RestaurantsPage() {
  const {
    userRestaurants,
    activeRestaurant,
    selectRestaurant,
    deleteRestaurant,
    getPublicMenuBySlug,
  } = useApp();
  const router = useRouter();

  const [createOpen, setCreateOpen] = useState(false);
  const [restaurantToDelete, setRestaurantToDelete] =
    useState<Restaurant | null>(null);

  function handleSelectAndGo(rest: Restaurant, path: string) {
    selectRestaurant(rest.id);
    router.push(path);
  }

  function confirmDelete() {
    if (!restaurantToDelete) return;
    deleteRestaurant(restaurantToDelete.id);
    toast.success(`Restaurante "${restaurantToDelete.name}" eliminado`);
    setRestaurantToDelete(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Mis Restaurantes</h2>
          <p className="text-sm text-muted-foreground">
            Administra múltiples negocios o sucursales desde tu cuenta. Cada uno tiene su
            propio menú y código QR.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          Nuevo restaurante
        </Button>
      </div>

      {userRestaurants.length === 0 ? (
        <Card className="py-12">
          <CardContent className="flex flex-col items-center text-center space-y-3">
            <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <Store className="size-6" />
            </div>
            <h3 className="font-semibold text-lg">Sin restaurantes todavía</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              Crea tu primer restaurante para configurar categorías, platillos y descargar
              su código QR.
            </p>
            <Button onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" />
              Crear mi primer restaurante
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {userRestaurants.map((rest) => {
            const isSelected = rest.id === activeRestaurant?.id;
            const summary = getPublicMenuBySlug(rest.slug);
            const catCount = summary?.categories.length ?? 0;
            const itemCount = summary?.items.length ?? 0;

            return (
              <Card
                key={rest.id}
                className={`overflow-hidden pt-0 gap-4 transition-all ${
                  isSelected ? "ring-2 ring-primary/60 shadow-md" : "hover:shadow-sm"
                }`}
              >
                {/* Portada */}
                <div className="relative h-36 bg-stone-900 overflow-hidden">
                  {rest.cover_url ? (
                    <img
                      src={rest.cover_url}
                      alt={rest.name}
                      className="size-full object-cover opacity-85"
                    />
                  ) : (
                    <div
                      className="size-full"
                      style={{
                        background: `linear-gradient(135deg, ${rest.primary_color}, #1c1917)`,
                      }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    {isSelected && (
                      <Badge className="bg-white text-stone-950 hover:bg-white gap-1">
                        <CheckCircle2 className="size-3 text-emerald-600" />
                        Seleccionado
                      </Badge>
                    )}
                    <Badge
                      variant={rest.is_active ? "default" : "secondary"}
                      style={
                        rest.is_active
                          ? { backgroundColor: rest.primary_color }
                          : undefined
                      }
                    >
                      {rest.is_active ? "Público" : "Pausado"}
                    </Badge>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <p className="font-bold text-lg leading-tight truncate">
                      {rest.name}
                    </p>
                    <p className="text-xs text-white/80 truncate">
                      {rest.cuisine_type || "Restaurante"} · {rest.currency_code} (
                      {rest.currency_symbol})
                    </p>
                  </div>
                </div>

                <CardHeader className="py-0">
                  <CardTitle className="sr-only">{rest.name}</CardTitle>
                  <CardDescription className="line-clamp-2 min-h-[2.5rem]">
                    {rest.description || "Sin descripción configurada."}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-3 py-0">
                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted/60 p-2.5 text-xs">
                    <div>
                      <p className="text-muted-foreground">Categorías</p>
                      <p className="font-semibold text-sm">{catCount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Platillos</p>
                      <p className="font-semibold text-sm">{itemCount}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground font-mono bg-background border rounded-md px-2.5 py-1.5">
                    <span className="truncate">/menu/{rest.slug}</span>
                    <Link
                      href={`/menu/${rest.slug}`}
                      target="_blank"
                      className="text-primary hover:underline inline-flex items-center gap-1 shrink-0 ml-2 font-sans font-medium"
                    >
                      Abrir <ExternalLink className="size-3" />
                    </Link>
                  </div>
                </CardContent>

                <CardFooter className="pt-2 flex flex-wrap gap-2 justify-between border-t">
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      size="sm"
                      onClick={() => handleSelectAndGo(rest, "/dashboard/menu")}
                    >
                      <UtensilsCrossed className="size-3.5" />
                      Menú
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleSelectAndGo(rest, "/dashboard/qr")}
                    >
                      <QrCode className="size-3.5" />
                      QR
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        handleSelectAndGo(rest, "/dashboard/configuracion")
                      }
                    >
                      <Settings className="size-3.5" />
                    </Button>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-muted-foreground hover:text-destructive size-8"
                    onClick={() => setRestaurantToDelete(rest)}
                    title="Eliminar restaurante"
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      <CreateRestaurantDialog open={createOpen} onOpenChange={setCreateOpen} />

      <Dialog
        open={Boolean(restaurantToDelete)}
        onOpenChange={(open) => !open && setRestaurantToDelete(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>¿Eliminar restaurante?</DialogTitle>
            <DialogDescription>
              Esta acción eliminará{" "}
              <span className="font-semibold text-foreground">
                {restaurantToDelete?.name}
              </span>{" "}
              junto con todas sus categorías, platillos y configuración de QR (simulando{" "}
              <code className="font-mono text-xs">ON DELETE CASCADE</code>).
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRestaurantToDelete(null)}
            >
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Sí, eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
