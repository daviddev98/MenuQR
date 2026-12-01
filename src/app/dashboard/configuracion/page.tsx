"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Clock,
  ExternalLink,
  MapPin,
  Palette,
  Phone,
  Save,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import { BRAND_COLOR_PRESETS, CURRENCY_OPTIONS, type Restaurant } from "@/lib/types";
import { slugify } from "@/lib/utils";

const COVER_PRESETS = [
  {
    label: "Parrilla",
    url: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1400&q=80",
  },
  {
    label: "Cafetería",
    url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=80",
  },
  {
    label: "Restaurante",
    url: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=80",
  },
  {
    label: "Pizza & Pasta",
    url: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1400&q=80",
  },
];

export default function RestaurantSettingsPage() {
  const { activeRestaurant } = useApp();

  if (!activeRestaurant) {
    return (
      <div className="py-12 text-center space-y-3">
        <Store className="size-10 mx-auto text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Selecciona o crea un restaurante para configurar sus datos.
        </p>
        <Button asChild>
          <Link href="/dashboard/restaurantes">Ir a Mis Restaurantes</Link>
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
      toast.error(res.error ?? "No se pudieron guardar los cambios");
      return;
    }
    toast.success("Configuración del restaurante actualizada");
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Configuración de Restaurante
          </h2>
          <p className="text-sm text-muted-foreground">
            Personaliza la información pública, identidad visual y estado de{" "}
            <span className="font-medium text-foreground">
              {activeRestaurant.name}
            </span>
            .
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" asChild>
            <Link href={`/menu/${activeRestaurant.slug}`} target="_blank">
              Ver menú público <ExternalLink className="size-4" />
            </Link>
          </Button>
          <Button type="submit">
            <Save className="size-4" />
            Guardar cambios
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Columna izquierda: Formularios */}
        <div className="lg:col-span-8 space-y-6">
          {/* Información general */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Información general</CardTitle>
              <CardDescription>
                Estos datos se muestran en el encabezado del menú digital y en la tarjeta
                QR.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cfg-name">Nombre comercial *</Label>
                  <Input
                    id="cfg-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cfg-cuisine">Tipo de cocina</Label>
                  <Input
                    id="cfg-cuisine"
                    placeholder="Ej. Parrilla, Sushi, Café"
                    value={cuisineType}
                    onChange={(e) => setCuisineType(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cfg-slug">Enlace público del menú (slug)</Label>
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
                <p className="text-xs text-muted-foreground">
                  Si modificas el slug, recuerda volver a descargar el código QR
                  actualizado.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cfg-desc">Descripción</Label>
                <Textarea
                  id="cfg-desc"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <Label htmlFor="cfg-active">Menú público activo</Label>
                  <p className="text-xs text-muted-foreground">
                    Si lo pausas, quienes escaneen el QR verán un aviso de menú
                    temporalmente no disponible.
                  </p>
                </div>
                <Switch
                  id="cfg-active"
                  checked={isActive}
                  onCheckedChange={setIsActive}
                />
              </div>
            </CardContent>
          </Card>

          {/* Identidad visual y moneda */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Palette className="size-4 text-primary" />
                Identidad visual y moneda
              </CardTitle>
              <CardDescription>
                Define los colores, imágenes y formato de precios de tu carta.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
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

                <div className="space-y-2">
                  <Label htmlFor="cfg-color-hex">Color principal</Label>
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
                      className="font-mono"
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
                    className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs transition-all cursor-pointer ${
                      primaryColor.toLowerCase() === preset.hex.toLowerCase()
                        ? "border-foreground bg-accent font-medium"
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
              </div>

              <div className="space-y-2">
                <Label htmlFor="cfg-cover">URL de imagen de portada</Label>
                <Input
                  id="cfg-cover"
                  type="url"
                  placeholder="https://..."
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                />
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-xs text-muted-foreground mr-1">
                    Portadas de prueba:
                  </span>
                  {COVER_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setCoverUrl(p.url)}
                      className="text-xs px-2.5 py-0.5 rounded-md border hover:bg-accent transition-colors cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cfg-logo">URL de logotipo (opcional)</Label>
                <Input
                  id="cfg-logo"
                  type="url"
                  placeholder="https://... (si se deja vacío se usa un monograma elegante)"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Contacto y horarios */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Contacto y ubicación</CardTitle>
              <CardDescription>
                Información visible en la cabecera del menú público para tus clientes.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="cfg-phone">Teléfono</Label>
                <Input
                  id="cfg-phone"
                  placeholder="+504 2234-8910"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="cfg-wa">WhatsApp</Label>
                <Input
                  id="cfg-wa"
                  placeholder="+504 9988-1122"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="cfg-address">Dirección física</Label>
                <Input
                  id="cfg-address"
                  placeholder="Blvd. Morazán, Tegucigalpa"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="cfg-hours">Horario de atención</Label>
                <Input
                  id="cfg-hours"
                  placeholder="Lun - Dom: 11:30 AM - 10:00 PM"
                  value={openingHours}
                  onChange={(e) => setOpeningHours(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Columna derecha: Vista previa en vivo */}
        <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
          <Card className="overflow-hidden pt-0 gap-4">
            <div className="relative h-40 bg-stone-900">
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
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              <div className="absolute top-3 right-3">
                <Badge
                  style={{ backgroundColor: primaryColor }}
                  className="text-white border-0"
                >
                  Vista previa móvil
                </Badge>
              </div>
              <div className="absolute bottom-3 left-4 right-4 text-white flex items-end gap-3">
                <div
                  className="size-12 rounded-xl border-2 border-white/80 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden shadow-md"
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
                  <p className="font-bold text-base leading-tight truncate">
                    {name || "Nombre del restaurante"}
                  </p>
                  <p className="text-xs text-white/80 truncate">
                    {cuisineType || "Tipo de cocina"}
                  </p>
                </div>
              </div>
            </div>

            <CardContent className="space-y-3 text-xs">
              <p className="text-muted-foreground leading-relaxed">
                {description || "Descripción visible para tus clientes."}
              </p>
              <Separator />
              <div className="space-y-2 text-muted-foreground">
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
              <div className="pt-2">
                <span
                  className="inline-flex items-center rounded-full px-3 py-1 text-white font-medium text-xs"
                  style={{ backgroundColor: primaryColor }}
                >
                  Ejemplo de botón · {currentCurrency.symbol} 195.00
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}
