"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, MapPin, Phone, Save, Store } from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  BRAND_COLOR_PRESETS,
  CURRENCY_OPTIONS,
  type Restaurant,
} from "@/lib/types";
import { slugify } from "@/lib/utils";

const COVER_PRESETS = [
  {
    label: "Parrilla",
    url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=80",
  },
  {
    label: "Café",
    url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80",
  },
  {
    label: "Salón",
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80",
  },
  {
    label: "Bistró",
    url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80",
  },
];

export default function RestaurantSettingsPage() {
  const { activeRestaurant } = useApp();

  if (!activeRestaurant) {
    return (
      <div className="py-16 text-center space-y-3">
        <Store className="size-8 mx-auto text-muted-foreground" />
        <Button size="sm" asChild>
          <Link href="/dashboard/restaurantes">Ir a Restaurantes</Link>
        </Button>
      </div>
    );
  }

  return (
    <RestaurantSettingsForm
      key={activeRestaurant.id}
      activeRestaurant={activeRestaurant}
    />
  );
}

function RestaurantSettingsForm({
  activeRestaurant,
}: {
  activeRestaurant: Restaurant;
}) {
  const { updateRestaurant } = useApp();

  const [name, setName] = useState(activeRestaurant.name);
  const [slug, setSlug] = useState(activeRestaurant.slug);
  const [cuisineType, setCuisineType] = useState(activeRestaurant.cuisine_type);
  const [description, setDescription] = useState(activeRestaurant.description);
  const [primaryColor, setPrimaryColor] = useState(activeRestaurant.primary_color);
  const [currencyCode, setCurrencyCode] = useState(activeRestaurant.currency_code);
  const [coverUrl, setCoverUrl] = useState(activeRestaurant.cover_url);
  const [logoUrl, setLogoUrl] = useState(activeRestaurant.logo_url);
  const [phone, setPhone] = useState(activeRestaurant.phone);
  const [whatsapp, setWhatsapp] = useState(activeRestaurant.whatsapp);
  const [address, setAddress] = useState(activeRestaurant.address);
  const [openingHours, setOpeningHours] = useState(activeRestaurant.opening_hours);
  const [isActive, setIsActive] = useState(activeRestaurant.is_active);

  const currentCurrency =
    CURRENCY_OPTIONS.find((c) => c.code === currencyCode) ?? CURRENCY_OPTIONS[0];

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = updateRestaurant(activeRestaurant.id, {
      name: name.trim(),
      slug: slugify(slug || name),
      cuisine_type: cuisineType.trim(),
      description: description.trim(),
      primary_color: primaryColor,
      currency_code: currentCurrency.code,
      currency_symbol: currentCurrency.symbol,
      cover_url: coverUrl.trim(),
      logo_url: logoUrl.trim(),
      phone: phone.trim(),
      whatsapp: whatsapp.trim(),
      address: address.trim(),
      opening_hours: openingHours.trim(),
      is_active: isActive,
    });

    if (!res.ok) {
      toast.error(res.error ?? "No se pudo guardar");
      return;
    }
    toast.success("Guardado");
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Configuración</h2>
        <Button type="submit" size="sm">
          <Save className="size-3.5" />
          Guardar
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 space-y-5">
          <Card className="py-5 gap-4">
            <CardHeader className="pb-0">
              <CardTitle className="text-sm font-semibold">General</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="cfg-name">Nombre</Label>
                  <Input
                    id="cfg-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cfg-cuisine">Cocina</Label>
                  <Input
                    id="cfg-cuisine"
                    value={cuisineType}
                    onChange={(e) => setCuisineType(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cfg-slug">Enlace</Label>
                <div className="flex items-center">
                  <span className="h-9 px-3 inline-flex items-center rounded-l-md border border-r-0 bg-muted text-xs text-muted-foreground font-mono">
                    /menu/
                  </span>
                  <Input
                    id="cfg-slug"
                    className="rounded-l-none font-mono text-sm"
                    value={slug}
                    onChange={(e) => setSlug(slugify(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cfg-desc">Descripción</Label>
                <Textarea
                  id="cfg-desc"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <Label htmlFor="cfg-active" className="cursor-pointer">
                  Menú público activo
                </Label>
                <Switch
                  id="cfg-active"
                  checked={isActive}
                  onCheckedChange={setIsActive}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="py-5 gap-4">
            <CardHeader className="pb-0">
              <CardTitle className="text-sm font-semibold">Apariencia</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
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

                <div className="space-y-1.5">
                  <Label htmlFor="cfg-color-hex">Color</Label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="size-9 rounded-md border border-input bg-transparent p-0.5 cursor-pointer shrink-0"
                    />
                    <Input
                      id="cfg-color-hex"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="font-mono text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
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
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cfg-cover">Portada (URL)</Label>
                <Input
                  id="cfg-cover"
                  type="url"
                  placeholder="https://..."
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                />
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {COVER_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setCoverUrl(p.url)}
                      className="text-[11px] px-2 py-0.5 rounded-md border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cfg-logo">Logo (URL)</Label>
                <Input
                  id="cfg-logo"
                  type="url"
                  placeholder="https://..."
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="py-5 gap-4">
            <CardHeader className="pb-0">
              <CardTitle className="text-sm font-semibold">Contacto</CardTitle>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="cfg-phone">Teléfono</Label>
                <Input
                  id="cfg-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="cfg-wa">WhatsApp</Label>
                <Input
                  id="cfg-wa"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="cfg-address">Dirección</Label>
                <Input
                  id="cfg-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="cfg-hours">Horario</Label>
                <Input
                  id="cfg-hours"
                  value={openingHours}
                  onChange={(e) => setOpeningHours(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 lg:sticky lg:top-20">
          <Card className="overflow-hidden pt-0 gap-4">
            <div className="relative h-36 bg-stone-900">
              {coverUrl ? (
                <img
                  src={coverUrl}
                  alt="Portada"
                  className="size-full object-cover opacity-85"
                />
              ) : (
                <div
                  className="size-full"
                  style={{
                    background: `linear-gradient(135deg, ${primaryColor}, #1c1917)`,
                  }}
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-white flex items-end gap-3">
                <div
                  className="size-11 rounded-xl border-2 border-white/80 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden"
                  style={{ backgroundColor: primaryColor }}
                >
                  {logoUrl ? (
                    <img
                      src={logoUrl}
                      alt={name}
                      className="size-full object-cover bg-white"
                    />
                  ) : (
                    (name || "MR")
                      .split(" ")
                      .slice(0, 2)
                      .map((w) => w[0]?.toUpperCase() ?? "")
                      .join("")
                  )}
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-sm leading-tight truncate">
                    {name || "Restaurante"}
                  </p>
                  <p className="text-[11px] text-white/75 truncate">
                    {cuisineType}
                  </p>
                </div>
              </div>
            </div>

            <CardContent className="space-y-3 text-xs text-muted-foreground">
              {description && <p className="leading-relaxed">{description}</p>}
              <div className="space-y-1.5">
                {openingHours && (
                  <div className="flex items-center gap-2">
                    <Clock className="size-3.5 shrink-0" style={{ color: primaryColor }} />
                    <span>{openingHours}</span>
                  </div>
                )}
                {address && (
                  <div className="flex items-center gap-2">
                    <MapPin className="size-3.5 shrink-0" style={{ color: primaryColor }} />
                    <span>{address}</span>
                  </div>
                )}
                {(phone || whatsapp) && (
                  <div className="flex items-center gap-2">
                    <Phone className="size-3.5 shrink-0" style={{ color: primaryColor }} />
                    <span>{whatsapp || phone}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
