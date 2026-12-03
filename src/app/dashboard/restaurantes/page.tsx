"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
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
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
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
    toast.success(`"${restaurantToDelete.name}" eliminado`);
    setRestaurantToDelete(null);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Restaurantes</h2>
        <Button size="sm" onClick={() => setCreateOpen(true)}>
          <Plus className="size-4" />
          Nuevo
        </Button>
      </div>

      {userRestaurants.length === 0 ? (
        <Card className="py-14">
          <CardContent className="flex flex-col items-center text-center space-y-3">
            <Store className="size-7 text-muted-foreground" />
            <p className="text-sm font-medium">Sin restaurantes</p>
            <Button size="sm" onClick={() => setCreateOpen(true)}>
              <Plus className="size-4" />
              Crear restaurante
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {userRestaurants.map((rest) => {
            const isSelected = rest.id === activeRestaurant?.id;
            const summary = getPublicMenuBySlug(rest.slug);
            const catCount = summary?.categories.length ?? 0;
            const itemCount = summary?.items.length ?? 0;

            return (
              <Card
                key={rest.id}
                className={`overflow-hidden pt-0 gap-4 transition-all ${
                  isSelected ? "ring-1 ring-primary/60" : ""
                }`}
              >
                <div className="relative h-32 bg-stone-900 overflow-hidden">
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
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    {isSelected && (
                      <Badge className="bg-white text-stone-950 hover:bg-white text-[10px]">
                        Activo
                      </Badge>
                    )}
                    {!rest.is_active && (
                      <Badge variant="secondary" className="text-[10px]">
                        Pausado
                      </Badge>
                    )}
                  </div>
                  <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                    <p className="font-semibold text-base leading-tight truncate">
                      {rest.name}
                    </p>
                    <p className="text-xs text-white/75 truncate">
                      {rest.cuisine_type || "Restaurante"} · {rest.currency_code}
                    </p>
                  </div>
                </div>

                <CardContent className="space-y-3 py-0">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>
                      {catCount} categorías · {itemCount} platillos
                    </span>
                    <Link
                      href={`/menu/${rest.slug}`}
                      target="_blank"
                      className="text-foreground hover:text-primary inline-flex items-center gap-1 font-medium transition-colors"
                    >
                      Abrir <ExternalLink className="size-3" />
                    </Link>
                  </div>
                  <p className="text-xs text-muted-foreground font-mono truncate bg-muted/50 rounded-md px-2.5 py-1.5">
                    /menu/{rest.slug}
                  </p>
                </CardContent>

                <CardFooter className="pt-3 flex items-center justify-between border-t">
                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="secondary"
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
                      size="icon"
                      variant="ghost"
                      className="size-8"
                      onClick={() =>
                        handleSelectAndGo(rest, "/dashboard/configuracion")
                      }
                      title="Configuración"
                    >
                      <Settings className="size-3.5" />
                    </Button>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-muted-foreground hover:text-destructive size-8"
                    onClick={() => setRestaurantToDelete(rest)}
                    title="Eliminar"
                  >
                    <Trash2 className="size-3.5" />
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
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Eliminar {restaurantToDelete?.name}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Se eliminarán el restaurante, sus categorías, platillos y código QR.
          </p>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setRestaurantToDelete(null)}
            >
              Cancelar
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Eliminar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
