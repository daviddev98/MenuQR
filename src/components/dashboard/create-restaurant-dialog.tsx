"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { BRAND_COLOR_PRESETS, CURRENCY_OPTIONS } from "@/lib/types";
import { slugify } from "@/lib/utils";

interface CreateRestaurantDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: (restaurantId: string) => void;
}

export function CreateRestaurantDialog({
  open,
  onOpenChange,
  onCreated,
}: CreateRestaurantDialogProps) {
  const { createRestaurant } = useApp();

  const [name, setName] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [description, setDescription] = useState("");
  const [currencyCode, setCurrencyCode] = useState("HNL");
  const [primaryColor, setPrimaryColor] = useState("#EA580C");
  const [address, setAddress] = useState("");
  const [openingHours, setOpeningHours] = useState("Lun - Dom: 11:00 AM - 10:00 PM");

  function resetForm() {
    setName("");
    setCuisineType("");
    setDescription("");
    setCurrencyCode("HNL");
    setPrimaryColor("#EA580C");
    setAddress("");
    setOpeningHours("Lun - Dom: 11:00 AM - 10:00 PM");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Ingresa un nombre para el restaurante.");
      return;
    }
    const currency =
      CURRENCY_OPTIONS.find((c) => c.code === currencyCode) ?? CURRENCY_OPTIONS[0];
    const created = createRestaurant({
      name,
      cuisine_type: cuisineType || "Restaurante",
      description:
        description || "Menú digital interactivo actualizado en tiempo real.",
      primary_color: primaryColor,
      currency_code: currency.code,
      currency_symbol: currency.symbol,
      address,
      opening_hours: openingHours,
    });
    toast.success(`Restaurante "${created.name}" creado y seleccionado`);
    resetForm();
    onOpenChange(false);
    onCreated?.(created.id);
  }

  const previewSlug = slugify(name || "mi-nuevo-restaurante");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Nuevo restaurante</DialogTitle>
          <DialogDescription>
            Configura un nuevo negocio en tu cuenta. Podrás editar su menú y generar su
            propio código QR independiente.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-rest-name">Nombre del restaurante *</Label>
            <Input
              id="new-rest-name"
              placeholder="Ej. Taquería El Fogón"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <p className="text-xs text-muted-foreground font-mono">
              Enlace del menú QR: /menu/{previewSlug || "mi-restaurante"}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="new-rest-cuisine">Tipo de cocina</Label>
              <Input
                id="new-rest-cuisine"
                placeholder="Ej. Parrilla, Mariscos, Café"
                value={cuisineType}
                onChange={(e) => setCuisineType(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Moneda del menú</Label>
              <Select value={currencyCode} onValueChange={setCurrencyCode}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CURRENCY_OPTIONS.map((c) => (
                    <SelectItem key={c.code} value={c.code}>
                      {c.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-rest-desc">Descripción corta</Label>
            <Textarea
              id="new-rest-desc"
              placeholder="Cuéntale a tus clientes qué hace especial tu cocina..."
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="new-rest-addr">Dirección</Label>
              <Input
                id="new-rest-addr"
                placeholder="Col. Centro, Calle Principal"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-rest-hours">Horarios</Label>
              <Input
                id="new-rest-hours"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Color principal de marca</Label>
            <div className="flex flex-wrap items-center gap-2">
              {BRAND_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => setPrimaryColor(preset.hex)}
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-all cursor-pointer ${
                    primaryColor.toLowerCase() === preset.hex.toLowerCase()
                      ? "border-foreground bg-accent font-medium shadow-xs"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  <span
                    className="size-3 rounded-full"
                    style={{ backgroundColor: preset.hex }}
                  />
                  {preset.name}
                </button>
              ))}
              <input
                type="color"
                aria-label="Color personalizado"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="size-7 rounded-md border border-border cursor-pointer bg-transparent p-0.5"
              />
            </div>
          </div>

          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit">Crear restaurante</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
