"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Clock,
  ExternalLink,
  FolderPlus,
  Pencil,
  Plus,
  Search,
  Star,
  Store,
  Trash2,
  UtensilsCrossed,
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
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { DIETARY_TAGS, type MenuCategory, type MenuItem } from "@/lib/types";
import { formatPrice } from "@/lib/utils";

const DISH_IMAGE_PRESETS = [
  {
    label: "Parrilla",
    url: "https://images.unsplash.com/photo-1546964124-0cce460f38ef?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Hamburguesa",
    url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Bowl",
    url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Café",
    url: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Postre",
    url: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80",
  },
  {
    label: "Bebida",
    url: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80",
  },
];

export default function MenuEditorPage() {
  const {
    activeRestaurant,
    activeCategories,
    activeItems,
    createCategory,
    updateCategory,
    deleteCategory,
    moveCategory,
    createMenuItem,
    updateMenuItem,
    deleteMenuItem,
  } = useApp();

  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);

  // Dialog Categoría
  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(
    null
  );
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catActive, setCatActive] = useState(true);

  // Dialog Platillo
  const [itemDialogOpen, setItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [itemName, setItemName] = useState("");
  const [itemCategoryId, setItemCategoryId] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemPrepTime, setItemPrepTime] = useState("15");
  const [itemDesc, setItemDesc] = useState("");
  const [itemImageUrl, setItemImageUrl] = useState("");
  const [itemAvailable, setItemAvailable] = useState(true);
  const [itemFeatured, setItemFeatured] = useState(false);
  const [itemTags, setItemTags] = useState<string[]>([]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeItems.filter((item) => {
      if (selectedCategoryId !== "all" && item.category_id !== selectedCategoryId) {
        return false;
      }
      if (onlyAvailable && !item.is_available) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [activeItems, selectedCategoryId, searchQuery, onlyAvailable]);

  if (!activeRestaurant) {
    return (
      <div className="py-12 text-center space-y-3">
        <Store className="size-10 mx-auto text-muted-foreground" />
        <p className="text-sm text-muted-foreground">
          Crea o selecciona un restaurante para editar su menú.
        </p>
        <Button asChild>
          <Link href="/dashboard/restaurantes">Ir a Mis Restaurantes</Link>
        </Button>
      </div>
    );
  }

  function openNewCategory() {
    setEditingCategory(null);
    setCatName("");
    setCatDesc("");
    setCatActive(true);
    setCatDialogOpen(true);
  }

  function openEditCategory(cat: MenuCategory) {
    setEditingCategory(cat);
    setCatName(cat.name);
    setCatDesc(cat.description);
    setCatActive(cat.is_active);
    setCatDialogOpen(true);
  }

  function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!activeRestaurant || !catName.trim()) return;

    if (editingCategory) {
      updateCategory(editingCategory.id, {
        name: catName.trim(),
        description: catDesc.trim(),
        is_active: catActive,
      });
      toast.success("Categoría actualizada");
    } else {
      const created = createCategory(activeRestaurant.id, {
        name: catName.trim(),
        description: catDesc.trim(),
        is_active: catActive,
      });
      setSelectedCategoryId(created.id);
      toast.success(`Categoría "${created.name}" creada`);
    }
    setCatDialogOpen(false);
  }

  function handleDeleteCategory(cat: MenuCategory) {
    deleteCategory(cat.id);
    if (selectedCategoryId === cat.id) {
      setSelectedCategoryId("all");
    }
    toast.success(`Categoría "${cat.name}" eliminada`);
  }

  function openNewItem() {
    if (activeCategories.length === 0) {
      toast.error("Primero crea al menos una categoría para tu menú.");
      openNewCategory();
      return;
    }
    setEditingItem(null);
    setItemName("");
    setItemCategoryId(
      selectedCategoryId !== "all"
        ? selectedCategoryId
        : activeCategories[0].id
    );
    setItemPrice("");
    setItemPrepTime("15");
    setItemDesc("");
    setItemImageUrl("");
    setItemAvailable(true);
    setItemFeatured(false);
    setItemTags([]);
    setItemDialogOpen(true);
  }

  function openEditItem(item: MenuItem) {
    setEditingItem(item);
    setItemName(item.name);
    setItemCategoryId(item.category_id);
    setItemPrice(String(item.price));
    setItemPrepTime(item.prep_time_minutes ? String(item.prep_time_minutes) : "");
    setItemDesc(item.description);
    setItemImageUrl(item.image_url);
    setItemAvailable(item.is_available);
    setItemFeatured(item.is_featured);
    setItemTags(item.tag_codes);
    setItemDialogOpen(true);
  }

  function toggleTag(code: string) {
    setItemTags((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  }

  function handleSaveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!activeRestaurant || !itemName.trim() || !itemCategoryId) return;

    const numericPrice = Number(itemPrice);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      toast.error("Ingresa un precio válido mayor o igual a 0.");
      return;
    }

    const prep = itemPrepTime.trim() ? Number(itemPrepTime) : null;

    if (editingItem) {
      updateMenuItem(editingItem.id, {
        category_id: itemCategoryId,
        name: itemName.trim(),
        description: itemDesc.trim(),
        price: numericPrice,
        image_url: itemImageUrl.trim(),
        is_available: itemAvailable,
        is_featured: itemFeatured,
        prep_time_minutes: prep && prep > 0 ? prep : null,
        tag_codes: itemTags,
      });
      toast.success("Platillo actualizado");
    } else {
      createMenuItem({
        restaurant_id: activeRestaurant.id,
        category_id: itemCategoryId,
        name: itemName.trim(),
        description: itemDesc.trim(),
        price: numericPrice,
        image_url: itemImageUrl.trim(),
        is_available: itemAvailable,
        is_featured: itemFeatured,
        prep_time_minutes: prep && prep > 0 ? prep : null,
        tag_codes: itemTags,
      });
      toast.success("Platillo agregado al menú");
    }
    setItemDialogOpen(false);
  }

  const categoryMap = new Map(activeCategories.map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Editor de Menú</h2>
          <p className="text-sm text-muted-foreground">
            Organiza las categorías y platillos de{" "}
            <span className="font-medium text-foreground">
              {activeRestaurant.name}
            </span>
            . Los cambios se reflejan al instante en el enlace QR.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link href={`/menu/${activeRestaurant.slug}`} target="_blank">
              Previsualizar <ExternalLink className="size-3.5" />
            </Link>
          </Button>
          <Button variant="outline" size="sm" onClick={openNewCategory}>
            <FolderPlus className="size-4" />
            Nueva categoría
          </Button>
          <Button size="sm" onClick={openNewItem}>
            <Plus className="size-4" />
            Nuevo platillo
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Panel izquierdo: Categorías */}
        <Card className="lg:col-span-4 gap-4">
          <CardHeader className="pb-0">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Categorías</CardTitle>
              <Button variant="ghost" size="sm" onClick={openNewCategory}>
                <Plus className="size-3.5" /> Añadir
              </Button>
            </div>
            <CardDescription>
              Reordena las secciones tal como aparecerán en tu carta digital.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-2">
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              className={`w-full flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition-colors cursor-pointer ${
                selectedCategoryId === "all"
                  ? "border-primary bg-primary/8 font-semibold text-foreground"
                  : "hover:bg-muted/60"
              }`}
            >
              <span>Todos los platillos</span>
              <Badge variant="secondary" className="font-mono text-xs">
                {activeItems.length}
              </Badge>
            </button>

            {activeCategories.length === 0 ? (
              <div className="rounded-lg border border-dashed p-5 text-center text-xs text-muted-foreground">
                Crea tu primera categoría (ej. Entradas, Platos Fuertes, Bebidas).
              </div>
            ) : (
              activeCategories.map((cat, idx) => {
                const count = activeItems.filter(
                  (i) => i.category_id === cat.id
                ).length;
                const selected = selectedCategoryId === cat.id;

                return (
                  <div
                    key={cat.id}
                    className={`group rounded-lg border p-2.5 transition-colors ${
                      selected
                        ? "border-primary bg-primary/8"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium truncate">
                            {cat.name}
                          </span>
                          {!cat.is_active && (
                            <Badge variant="outline" className="text-[10px]">
                              Oculta
                            </Badge>
                          )}
                        </div>
                        {cat.description && (
                          <p className="text-[11px] text-muted-foreground truncate mt-0.5">
                            {cat.description}
                          </p>
                        )}
                      </button>
                      <Badge variant="secondary" className="font-mono text-xs shrink-0">
                        {count}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-end gap-1 mt-2 pt-2 border-t border-border/50">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        disabled={idx === 0}
                        onClick={() => moveCategory(cat.id, "up")}
                        title="Subir orden"
                      >
                        <ArrowUp className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        disabled={idx === activeCategories.length - 1}
                        onClick={() => moveCategory(cat.id, "down")}
                        title="Bajar orden"
                      >
                        <ArrowDown className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7"
                        onClick={() => openEditCategory(cat)}
                        title="Editar categoría"
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-7 text-muted-foreground hover:text-destructive"
                        onClick={() => handleDeleteCategory(cat)}
                        title="Eliminar categoría"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>

        {/* Panel derecho: Platillos */}
        <div className="lg:col-span-8 space-y-4">
          {/* Barra de búsqueda y filtros */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between bg-card border rounded-xl p-3">
            <div className="relative flex-1">
              <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Buscar platillo por nombre o ingrediente..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2.5 shrink-0 px-1">
              <Switch
                id="filter-avail"
                checked={onlyAvailable}
                onCheckedChange={setOnlyAvailable}
              />
              <Label htmlFor="filter-avail" className="text-xs cursor-pointer">
                Solo disponibles
              </Label>
            </div>
          </div>

          {filteredItems.length === 0 ? (
            <Card className="py-12">
              <CardContent className="flex flex-col items-center text-center space-y-3">
                <div className="size-12 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground">
                  <UtensilsCrossed className="size-6" />
                </div>
                <p className="font-medium">No hay platillos en esta vista</p>
                <p className="text-xs text-muted-foreground max-w-sm">
                  Agrega un nuevo platillo o cambia los filtros de búsqueda para ver el
                  resto de tu carta.
                </p>
                <Button size="sm" onClick={openNewItem}>
                  <Plus className="size-4" />
                  Agregar platillo
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3">
              {filteredItems.map((item) => {
                const cat = categoryMap.get(item.category_id);
                return (
                  <Card
                    key={item.id}
                    className={`py-0 overflow-hidden transition-all ${
                      !item.is_available ? "opacity-75 bg-muted/30" : ""
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row gap-4 p-4">
                      {/* Imagen */}
                      <div className="relative w-full sm:w-28 h-36 sm:h-28 rounded-lg overflow-hidden bg-muted shrink-0">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="size-full flex items-center justify-center text-muted-foreground">
                            <UtensilsCrossed className="size-7 opacity-40" />
                          </div>
                        )}
                        {item.is_featured && (
                          <Badge className="absolute top-1.5 left-1.5 text-[10px] px-1.5 py-0 bg-amber-500 text-white border-0">
                            <Star className="size-2.5 fill-current" /> Top
                          </Badge>
                        )}
                      </div>

                      {/* Contenido */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="font-semibold text-base leading-snug">
                                {item.name}
                              </h3>
                              <div className="flex flex-wrap items-center gap-2 mt-0.5 text-xs text-muted-foreground">
                                {cat && <span>{cat.name}</span>}
                                {item.prep_time_minutes && (
                                  <span className="inline-flex items-center gap-1">
                                    · <Clock className="size-3" />{" "}
                                    {item.prep_time_minutes} min
                                  </span>
                                )}
                              </div>
                            </div>
                            <span className="font-mono font-bold text-base shrink-0">
                              {formatPrice(
                                item.price,
                                activeRestaurant.currency_symbol
                              )}
                            </span>
                          </div>

                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {item.description || "Sin descripción."}
                          </p>

                          {item.tag_codes.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {item.tag_codes.map((code) => {
                                const tag = DIETARY_TAGS.find(
                                  (t) => t.code === code
                                );
                                if (!tag) return null;
                                return (
                                  <span
                                    key={code}
                                    className="inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-medium border"
                                    style={{
                                      color: tag.color,
                                      borderColor: `${tag.color}40`,
                                      backgroundColor: `${tag.color}12`,
                                    }}
                                  >
                                    {tag.label}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Controles rápidos */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-border/60">
                          <div className="flex items-center gap-4">
                            <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                              <Switch
                                checked={item.is_available}
                                onCheckedChange={(checked) => {
                                  updateMenuItem(item.id, {
                                    is_available: checked,
                                  });
                                  toast.info(
                                    checked
                                      ? `"${item.name}" disponible`
                                      : `"${item.name}" marcado como agotado`
                                  );
                                }}
                              />
                              <span
                                className={
                                  item.is_available
                                    ? "text-emerald-700 font-medium"
                                    : "text-muted-foreground"
                                }
                              >
                                {item.is_available ? "Disponible" : "Agotado"}
                              </span>
                            </label>

                            <button
                              type="button"
                              onClick={() =>
                                updateMenuItem(item.id, {
                                  is_featured: !item.is_featured,
                                })
                              }
                              className={`inline-flex items-center gap-1 text-xs cursor-pointer transition-colors ${
                                item.is_featured
                                  ? "text-amber-600 font-medium"
                                  : "text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              <Star
                                className={`size-3.5 ${
                                  item.is_featured ? "fill-amber-500" : ""
                                }`}
                              />
                              Destacado
                            </button>
                          </div>

                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openEditItem(item)}
                            >
                              <Pencil className="size-3.5" />
                              Editar
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8 text-muted-foreground hover:text-destructive"
                              onClick={() => {
                                deleteMenuItem(item.id);
                                toast.success(`"${item.name}" eliminado`);
                              }}
                              title="Eliminar platillo"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Modal Categoría */}
      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Editar categoría" : "Nueva categoría"}
            </DialogTitle>
            <DialogDescription>
              Agrupa tus platillos por sección (ej. Entradas, Parrilla, Postres).
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveCategory} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="cat-name">Nombre *</Label>
              <Input
                id="cat-name"
                placeholder="Ej. Entradas para Compartir"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cat-desc">Descripción breve</Label>
              <Textarea
                id="cat-desc"
                rows={2}
                placeholder="Texto opcional debajo del título de la categoría"
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between rounded-lg border p-3">
              <div>
                <Label htmlFor="cat-active">Visible en el menú público</Label>
                <p className="text-xs text-muted-foreground">
                  Si se desactiva, esta sección no aparecerá al escanear el QR.
                </p>
              </div>
              <Switch
                id="cat-active"
                checked={catActive}
                onCheckedChange={setCatActive}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setCatDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit">
                {editingCategory ? "Guardar cambios" : "Crear categoría"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal Platillo */}
      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Editar platillo" : "Nuevo platillo"}
            </DialogTitle>
            <DialogDescription>
              Completa los detalles del producto para mostrarlo en el menú digital.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveItem} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="item-name">Nombre del platillo *</Label>
                <Input
                  id="item-name"
                  placeholder="Ej. Puyazo a la Parrilla 12 oz"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Categoría *</Label>
                <Select value={itemCategoryId} onValueChange={setItemCategoryId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecciona categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {activeCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-2">
                  <Label htmlFor="item-price">
                    Precio ({activeRestaurant.currency_symbol}) *
                  </Label>
                  <Input
                    id="item-price"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="195.00"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="item-prep">Prep. (min)</Label>
                  <Input
                    id="item-prep"
                    type="number"
                    min="1"
                    placeholder="15"
                    value={itemPrepTime}
                    onChange={(e) => setItemPrepTime(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="item-desc">Descripción e ingredientes</Label>
              <Textarea
                id="item-desc"
                rows={2}
                placeholder="Describe ingredientes, acompañamientos o preparación..."
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="item-img">URL de fotografía</Label>
              <Input
                id="item-img"
                type="url"
                placeholder="https://..."
                value={itemImageUrl}
                onChange={(e) => setItemImageUrl(e.target.value)}
              />
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] text-muted-foreground mr-1">
                  Fotos rápidas:
                </span>
                {DISH_IMAGE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setItemImageUrl(p.url)}
                    className="text-[11px] px-2 py-0.5 rounded border hover:bg-accent transition-colors cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Etiquetas dietéticas / especiales</Label>
              <div className="flex flex-wrap gap-2">
                {DIETARY_TAGS.map((tag) => {
                  const active = itemTags.includes(tag.code);
                  return (
                    <button
                      key={tag.code}
                      type="button"
                      onClick={() => toggleTag(tag.code)}
                      className={`px-2.5 py-1 rounded-full text-xs border transition-all cursor-pointer ${
                        active ? "font-semibold shadow-xs" : "opacity-70 hover:opacity-100"
                      }`}
                      style={
                        active
                          ? {
                              backgroundColor: tag.color,
                              borderColor: tag.color,
                              color: "#ffffff",
                            }
                          : {
                              borderColor: `${tag.color}55`,
                              color: tag.color,
                            }
                      }
                    >
                      {tag.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 pt-1">
              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label htmlFor="item-avail" className="text-xs cursor-pointer">
                  Disponible ahora
                </Label>
                <Switch
                  id="item-avail"
                  checked={itemAvailable}
                  onCheckedChange={setItemAvailable}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border p-3">
                <Label htmlFor="item-feat" className="text-xs cursor-pointer">
                  Marcar como destacado
                </Label>
                <Switch
                  id="item-feat"
                  checked={itemFeatured}
                  onCheckedChange={setItemFeatured}
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setItemDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit">
                {editingItem ? "Guardar cambios" : "Agregar platillo"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
