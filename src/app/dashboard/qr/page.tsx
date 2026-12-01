"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  ImageDown,
  QrCode,
  ScanLine,
  Share2,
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
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import type { QrConfig, Restaurant } from "@/lib/types";

const QR_COLOR_SWATCHES = [
  "#1C1917",
  "#EA580C",
  "#0F766E",
  "#9F1239",
  "#1D4ED8",
  "#4C1D95",
];

const emptySubscribe = () => () => {};

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default function QrGeneratorPage() {
  const { activeRestaurant, activeQrConfig } = useApp();

  if (!activeRestaurant) {
    return (
      <div className="py-12 text-center space-y-3">
        <Store className="size-10 mx-auto text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Selecciona un restaurante para generar su código QR.
        </p>
        <Button asChild>
          <Link href="/dashboard/restaurantes">Ir a Mis Restaurantes</Link>
        </Button>
      </div>
    );
  }

  return (
    <QrGeneratorEditor
      key={activeRestaurant.id}
      activeRestaurant={activeRestaurant}
      activeQrConfig={activeQrConfig}
    />
  );
}

function QrGeneratorEditor({
  activeRestaurant,
  activeQrConfig,
}: {
  activeRestaurant: Restaurant;
  activeQrConfig: QrConfig | null;
}) {
  const { updateQrConfig } = useApp();

  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => "http://localhost:3000"
  );

  const [fgColor, setFgColor] = useState(activeQrConfig?.fg_color ?? "#1C1917");
  const [bgColor, setBgColor] = useState(activeQrConfig?.bg_color ?? "#FFFFFF");
  const [label, setLabel] = useState(activeQrConfig?.label ?? "Menú Principal");
  const [tableNumber, setTableNumber] = useState(
    activeQrConfig?.table_number ?? ""
  );
  const [includeFrame, setIncludeFrame] = useState(
    activeQrConfig?.include_frame ?? true
  );
  const [frameText, setFrameText] = useState(
    activeQrConfig?.frame_text ??
      `Escanea para ver el menú de ${activeRestaurant.name}`
  );

  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const targetUrl = useMemo(() => {
    const base = `${origin}/menu/${activeRestaurant.slug}`;
    const trimmedTable = tableNumber.trim();
    if (trimmedTable) {
      return `${base}?mesa=${encodeURIComponent(trimmedTable)}`;
    }
    return base;
  }, [origin, activeRestaurant.slug, tableNumber]);

  useEffect(() => {
    if (!targetUrl) return;
    let cancelled = false;
    QRCode.toDataURL(targetUrl, {
      width: 640,
      margin: 2,
      errorCorrectionLevel: "H",
      color: {
        dark: fgColor,
        light: bgColor,
      },
    })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        // Ignorar errores temporales si el usuario escribe un hex incompleto
      });
    return () => {
      cancelled = true;
    };
  }, [targetUrl, fgColor, bgColor]);

  function handleSaveConfig() {
    updateQrConfig(activeRestaurant.id, {
      label: label.trim() || "Menú Principal",
      table_number: tableNumber.trim(),
      fg_color: fgColor,
      bg_color: bgColor,
      include_frame: includeFrame,
      frame_text: frameText.trim() || "Escanea para ver nuestro menú",
    });
    toast.success("Diseño de QR guardado para este restaurante");
  }

  async function handleCopyUrl() {
    try {
      await navigator.clipboard.writeText(targetUrl);
      setCopied(true);
      toast.success("Enlace copiado al portapapeles");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("No se pudo copiar el enlace");
    }
  }

  async function handleDownloadRawPng() {
    if (!activeRestaurant) return;
    const pngUrl = await QRCode.toDataURL(targetUrl, {
      width: 1024,
      margin: 3,
      errorCorrectionLevel: "H",
      color: { dark: fgColor, light: bgColor },
    });
    const a = document.createElement("a");
    a.href = pngUrl;
    a.download = `qr-${activeRestaurant.slug}${
      tableNumber.trim() ? `-mesa-${tableNumber.trim()}` : ""
    }.png`;
    a.click();
    toast.success("Imagen PNG del código QR descargada");
  }

  async function handleDownloadSvg() {
    if (!activeRestaurant) return;
    const svgString = await QRCode.toString(targetUrl, {
      type: "svg",
      margin: 2,
      errorCorrectionLevel: "H",
      color: { dark: fgColor, light: bgColor },
    });
    const blob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `qr-${activeRestaurant.slug}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Archivo vectorial SVG descargado");
  }

  async function generateBrandedCardBlob(): Promise<Blob | null> {
    if (!activeRestaurant) return null;
    const width = 900;
    const height = 1220;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    // Fondo blanco limpio
    ctx.fillStyle = "#FAFAF9";
    ctx.fillRect(0, 0, width, height);

    // Encabezado con color de marca
    ctx.fillStyle = activeRestaurant.primary_color;
    ctx.fillRect(0, 0, width, 290);

    // Monograma del restaurante
    const initials = activeRestaurant.name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("");
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.arc(width / 2, 102, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 36px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(initials || "QR", width / 2, 104);

    // Nombre del restaurante y tipo de cocina
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 44px system-ui, -apple-system, sans-serif";
    ctx.fillText(activeRestaurant.name, width / 2, 196, width - 100);

    ctx.fillStyle = "rgba(255,255,255,0.88)";
    ctx.font = "500 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      activeRestaurant.cuisine_type || "Menú Digital Interactivo",
      width / 2,
      244,
      width - 120
    );

    // Tarjeta central blanca con sombra suave
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.08)";
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = "#FFFFFF";
    drawRoundedRect(ctx, 110, 340, width - 220, 680, 36);
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = "#E7E5E4";
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 110, 340, width - 220, 680, 36);
    ctx.stroke();

    // Generar QR de alta resolución e incrustarlo
    const qrHighRes = await QRCode.toDataURL(targetUrl, {
      width: 560,
      margin: 2,
      errorCorrectionLevel: "H",
      color: { dark: fgColor, light: bgColor },
    });

    await new Promise<void>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, (width - 520) / 2, 390, 520, 520);
        resolve();
      };
      img.onerror = reject;
      img.src = qrHighRes;
    });

    // Etiqueta opcional de mesa
    if (tableNumber.trim()) {
      ctx.fillStyle = activeRestaurant.primary_color;
      drawRoundedRect(ctx, width / 2 - 120, 932, 240, 52, 26);
      ctx.fill();
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 24px system-ui, -apple-system, sans-serif";
      ctx.fillText(`Mesa ${tableNumber.trim()}`, width / 2, 959);
    }

    // Texto CTA debajo de la tarjeta
    ctx.fillStyle = "#1C1917";
    ctx.font = "bold 30px system-ui, -apple-system, sans-serif";
    ctx.fillText(
      frameText.trim() || "Escanea para ver nuestro menú",
      width / 2,
      1090,
      width - 120
    );

    // URL al pie
    ctx.fillStyle = "#78716C";
    ctx.font = "500 20px ui-monospace, monospace";
    ctx.fillText(`/menu/${activeRestaurant.slug}`, width / 2, 1148, width - 120);

    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }

  async function handleDownloadBrandedCard() {
    if (!activeRestaurant) return;
    const blob = await generateBrandedCardBlob();
    if (!blob) {
      toast.error("No se pudo generar la tarjeta QR");
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tarjeta-menu-qr-${activeRestaurant.slug}.png`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Tarjeta QR lista para compartir o imprimir descargada");
  }

  async function handleNativeShare() {
    if (!activeRestaurant) return;
    try {
      const blob = await generateBrandedCardBlob();
      if (blob && typeof navigator !== "undefined" && navigator.share) {
        const file = new File(
          [blob],
          `menu-qr-${activeRestaurant.slug}.png`,
          { type: "image/png" }
        );
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: `Menú digital - ${activeRestaurant.name}`,
            text: `Escanea este QR o entra aquí para ver nuestro menú: ${targetUrl}`,
            files: [file],
          });
          return;
        }
        await navigator.share({
          title: `Menú digital - ${activeRestaurant.name}`,
          url: targetUrl,
        });
        return;
      }
      await handleCopyUrl();
    } catch {
      // El usuario canceló el diálogo de compartir
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Generador de Código QR
          </h2>
          <p className="text-sm text-muted-foreground">
            Personaliza y descarga la imagen del código QR de{" "}
            <span className="font-medium text-foreground">
              {activeRestaurant.name}
            </span>{" "}
            para compartir con tus clientes o imprimir en mesas.
          </p>
        </div>

        <Badge variant="outline" className="w-fit gap-1.5 py-1.5 px-3 bg-card">
          <ScanLine className="size-4 text-primary" />
          <span>{activeQrConfig?.scan_count ?? 0} escaneos registrados</span>
        </Badge>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Columna izquierda: Personalización */}
        <Card className="lg:col-span-6">
          <CardHeader>
            <CardTitle className="text-base">Personalización del QR</CardTitle>
            <CardDescription>
              Ajusta el estilo visual, texto de invitación o número de mesa.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Enlace destino */}
            <div className="space-y-2">
              <Label>Enlace público del menú</Label>
              <div className="flex gap-2">
                <Input
                  readOnly
                  value={targetUrl}
                  className="font-mono text-xs bg-muted/40"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleCopyUrl}
                  title="Copiar enlace"
                >
                  {copied ? (
                    <Check className="size-4 text-emerald-600" />
                  ) : (
                    <Copy className="size-4" />
                  )}
                </Button>
                <Button type="button" variant="outline" size="icon" asChild>
                  <Link
                    href={`/menu/${activeRestaurant.slug}${
                      tableNumber.trim()
                        ? `?mesa=${encodeURIComponent(tableNumber.trim())}`
                        : ""
                    }`}
                    target="_blank"
                    title="Abrir menú"
                  >
                    <ExternalLink className="size-4" />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="qr-label">Nombre del diseño</Label>
                <Input
                  id="qr-label"
                  placeholder="Ej. Menú Principal / Terraza"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="qr-table">Número de mesa (opcional)</Label>
                <Input
                  id="qr-table"
                  placeholder="Ej. 5 o Terraza 2"
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="qr-frame-text">Texto de invitación en la tarjeta</Label>
              <Input
                id="qr-frame-text"
                placeholder="Escanea para ver nuestro menú"
                value={frameText}
                onChange={(e) => setFrameText(e.target.value)}
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Color del código QR</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="size-9 rounded-md border border-input bg-transparent p-0.5 cursor-pointer shrink-0"
                  />
                  <Input
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="font-mono text-xs"
                  />
                </div>
                <div className="flex items-center gap-1.5 pt-1">
                  {QR_COLOR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setFgColor(hex)}
                      className={`size-6 rounded-full border-2 transition-transform cursor-pointer ${
                        fgColor.toLowerCase() === hex.toLowerCase()
                          ? "scale-110 border-foreground"
                          : "border-transparent"
                      }`}
                      style={{ backgroundColor: hex }}
                      title={hex}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Color de fondo del QR</Label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="size-9 rounded-md border border-input bg-transparent p-0.5 cursor-pointer shrink-0"
                  />
                  <Input
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="font-mono text-xs"
                  />
                </div>
                <p className="text-[11px] text-muted-foreground">
                  Mantén alto contraste para un escaneo rápido con celular.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="qr-include-frame">Vista con tarjeta imprimible</Label>
                <p className="text-xs text-muted-foreground">
                  Muestra el marco con nombre de restaurante y texto de invitación.
                </p>
              </div>
              <Switch
                id="qr-include-frame"
                checked={includeFrame}
                onCheckedChange={setIncludeFrame}
              />
            </div>

            <Separator />

            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={handleSaveConfig}>
                Guardar configuración QR
              </Button>
              <Button type="button" variant="outline" onClick={handleNativeShare}>
                <Share2 className="size-4" />
                Compartir
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Columna derecha: Vista previa y descargas */}
        <div className="lg:col-span-6 space-y-4">
          <Card className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <QrCode className="size-4 text-primary" />
                  Vista previa lista para clientes
                </CardTitle>
                <Badge variant="secondary">{label || "Menú Principal"}</Badge>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col items-center">
              {includeFrame ? (
                <div className="w-full max-w-sm rounded-2xl border shadow-md overflow-hidden bg-stone-50">
                  <div
                    className="px-6 py-5 text-center text-white space-y-1.5"
                    style={{ backgroundColor: activeRestaurant.primary_color }}
                  >
                    <div className="size-11 mx-auto rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
                      {activeRestaurant.name
                        .split(" ")
                        .slice(0, 2)
                        .map((w) => w[0]?.toUpperCase() ?? "")
                        .join("")}
                    </div>
                    <h3 className="font-bold text-lg leading-tight">
                      {activeRestaurant.name}
                    </h3>
                    <p className="text-xs text-white/85">
                      {activeRestaurant.cuisine_type || "Menú Digital Interactivo"}
                    </p>
                  </div>

                  <div className="p-6 flex flex-col items-center gap-4">
                    <div className="rounded-2xl border bg-white p-3 shadow-xs">
                      {qrDataUrl ? (
                        <img
                          src={qrDataUrl}
                          alt={`Código QR de ${activeRestaurant.name}`}
                          className="size-56 object-contain"
                        />
                      ) : (
                        <div className="size-56 flex items-center justify-center text-muted-foreground text-xs">
                          Generando QR...
                        </div>
                      )}
                    </div>

                    {tableNumber.trim() && (
                      <Badge
                        style={{ backgroundColor: activeRestaurant.primary_color }}
                        className="text-white border-0 px-3 py-1"
                      >
                        Mesa {tableNumber.trim()}
                      </Badge>
                    )}

                    <div className="text-center space-y-1">
                      <p className="font-semibold text-sm text-stone-900">
                        {frameText || "Escanea para ver nuestro menú"}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-mono">
                        /menu/{activeRestaurant.slug}
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border bg-white p-5 shadow-xs">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`Código QR de ${activeRestaurant.name}`}
                      className="size-64 object-contain"
                    />
                  ) : (
                    <div className="size-64 flex items-center justify-center text-muted-foreground text-xs">
                      Generando QR...
                    </div>
                  )}
                </div>
              )}

              {/* Botones de descarga */}
              <div className="w-full max-w-sm grid gap-2.5 mt-6">
                <Button size="lg" className="w-full" onClick={handleDownloadBrandedCard}>
                  <ImageDown className="size-4" />
                  Descargar Tarjeta QR (PNG para compartir)
                </Button>
                <div className="grid grid-cols-2 gap-2.5">
                  <Button variant="outline" onClick={handleDownloadRawPng}>
                    <Download className="size-4" />
                    Solo QR (PNG)
                  </Button>
                  <Button variant="outline" onClick={handleDownloadSvg}>
                    <FileCode2 className="size-4" />
                    Vector (SVG)
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
