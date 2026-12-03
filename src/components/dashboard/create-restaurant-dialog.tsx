"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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
    if (!name.trim()) return;

    const currency =
      CURRENCY_OPTIONS.find((c) => c.code === currencyCode) ?? CURRENCY_OPTIONS[0];
    const created = createRestaurant({
      name,
      cuisine_type: cuisineType || "Restaurante",
      description,
      primary_color: primaryColor,
      currency_code: currency.code,
      currency_symbol: currency.symbol,
      address,
      opening_hours: openingHours,
    });
    toast.success(`"${created.name}" creado`);
    resetForm();
    onOpenChange(false);
    onCreated?.(created.id);
  }

  const previewSlug = slugify(name || "restaurante");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Nuevo restaurante</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="new-rest-name">Nombre</Label>
            <Input
              id="new-rest-name"
              placeholder="Taquería El Fogón"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <p className="text-[11px] text-muted-foreground font-mono">
              /menu/{previewSlug || "restaurante"}
            </p>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="new-rest-cuisine">Cocina</Label>
              <Input
                id="new-rest-cuisine"
                placeholder="Parrilla, Café..."
                value={cuisineType}
                onChange={(e) => setCuisineType(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label>Moneda</Label>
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

          <div className="space-y-1.5">
            <Label htmlFor="new-rest-desc">Descripción</Label>
            <Textarea
              id="new-rest-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="new-rest-addr">Dirección</Label>
              <Input
                id="new-rest-addr"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="new-rest-hours">Horario</Label>
              <Input
                id="new-rest-hours"
                value={openingHours}
                onChange={(e) => setOpeningHours(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Color</Label>
            <div className="flex flex-wrap items-center gap-2">
              {BRAND_COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.hex}
                  type="button"
                  onClick={() => setPrimaryColor(preset.hex)}
                  className={`size-6 rounded-full border-2 transition-transform cursor-pointer ${
                    primaryColor.toLowerCase() === preset.hex.toLowerCase()
                      ? "scale-110 border-foreground"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: preset.hex }}
                  title={preset.name}
                />
              ))}
              <input
                type="color"
                aria-label="Color"
                value={primaryColor}
                onChange={(e) => setPrimaryColor(e.target.value)}
                className="size-6 rounded-md border border-border cursor-pointer bg-transparent p-0.5"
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
            <Button type="submit">Crear</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
