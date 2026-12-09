"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
    label: "Burger",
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
  const [draggingCatId, setDraggingCatId] = useState<string | null>(null);
  const [dragOverCatId, setDragOverCatId] = useState<string | null>(null);

  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<MenuCategory | null>(
    null
  );
  const [catName, setCatName] = useState("");
  const [catDesc, setCatDesc] = useState("");
  const [catActive, setCatActive] = useState(true);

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
      <div className="py-16 text-center space-y-3">
        <Store className="size-8 mx-auto text-muted-foreground" />
        <Button size="sm" asChild>
          <Link href="/dashboard/restaurantes">Ir a Restaurantes</Link>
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
      toast.success("Categoría creada");
    }
    setCatDialogOpen(false);
  }

  function handleDeleteCategory(cat: MenuCategory) {
    deleteCategory(cat.id);
    if (selectedCategoryId === cat.id) {
      setSelectedCategoryId("all");
    }
    toast.success("Categoría eliminada");
  }

  function resetCategoryDrag() {
    setDraggingCatId(null);
    setDragOverCatId(null);
  }

  function handleCategoryDrop(targetId: string) {
    if (!draggingCatId || draggingCatId === targetId) {
      resetCategoryDrag();
      return;
    }
    const from = activeCategories.findIndex((c) => c.id === draggingCatId);
    const to = activeCategories.findIndex((c) => c.id === targetId);
    if (from >= 0 && to >= 0) {
      const direction = to > from ? "down" : "up";
      for (let i = 0; i < Math.abs(to - from); i++) {
        moveCategory(draggingCatId, direction);
      }
    }
    resetCategoryDrag();
  }

  function openNewItem() {
    if (activeCategories.length === 0) {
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
      toast.error("Precio inválido");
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
      toast.success("Platillo agregado");
    }
    setItemDialogOpen(false);
  }

  const categoryMap = new Map(activeCategories.map((c) => [c.id, c]));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-semibold tracking-tight">Menú</h2>
        <Button size="sm" onClick={openNewItem}>
          <Plus className="size-3.5" />
          Platillo
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <Card className="lg:col-span-4 py-5 gap-3">
          <CardHeader className="flex flex-row items-center justify-between pb-0">
            <CardTitle className="text-sm font-semibold">Categorías</CardTitle>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={openNewCategory}
              title="Nueva categoría"
            >
              <Plus className="size-3.5" />
              Nueva
            </Button>
          </CardHeader>

          <CardContent className="space-y-1">
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              className={`w-full flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors cursor-pointer ${
                selectedCategoryId === "all"
                  ? "bg-accent font-medium text-foreground"
                  : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
              }`}
            >
              <span>Todos</span>
              <span className="font-mono text-xs text-muted-foreground">
                {activeItems.length}
              </span>
            </button>

            {activeCategories.map((cat, idx) => {
              const count = activeItems.filter(
                (i) => i.category_id === cat.id
              ).length;
              const selected = selectedCategoryId === cat.id;

              return (
                <div
                  key={cat.id}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move";
                    setDraggingCatId(cat.id);
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (dragOverCatId !== cat.id) setDragOverCatId(cat.id);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    handleCategoryDrop(cat.id);
                  }}
                  onDragEnd={resetCategoryDrag}
                  className={`group rounded-lg pl-1 pr-2.5 py-2 transition-colors ${
                    selected ? "bg-accent" : "hover:bg-muted/50"
                  } ${draggingCatId === cat.id ? "opacity-50" : ""} ${
                    dragOverCatId === cat.id && draggingCatId !== cat.id
                      ? "ring-1 ring-primary/40"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="text-muted-foreground/60 hover:text-muted-foreground cursor-grab active:cursor-grabbing shrink-0"
                      title="Arrastra para reordenar"
                    >
                      <GripVertical className="size-3.5" />
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className="flex-1 text-left min-w-0 cursor-pointer flex items-center gap-2"
                    >
                      <span
                        className={`text-sm truncate ${
                          selected
                            ? "font-medium text-foreground"
                            : "text-foreground/80"
                        }`}
                      >
                        {cat.name}
                      </span>
                      {!cat.is_active && (
                        <Badge variant="outline" className="text-[10px]">
                          Oculta
                        </Badge>
                      )}
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <div className="hidden group-hover:flex group-focus-within:flex items-center gap-0.5">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-6"
                          disabled={idx === 0}
                          onClick={() => moveCategory(cat.id, "up")}
                          title="Subir"
                        >
                          <ArrowUp className="size-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-6"
                          disabled={idx === activeCategories.length - 1}
                          onClick={() => moveCategory(cat.id, "down")}
                          title="Bajar"
                        >
                          <ArrowDown className="size-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-6"
                          onClick={() => openEditCategory(cat)}
                          title="Editar categoría"
                        >
                          <Pencil className="size-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-6 text-muted-foreground hover:text-destructive"
                          onClick={() => handleDeleteCategory(cat)}
                          title="Eliminar categoría"
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                      <span className="font-mono text-xs text-muted-foreground group-hover:hidden group-focus-within:hidden px-1">
                        {count}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <div className="lg:col-span-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1">
              <Search className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Buscar platillo..."
                className="pl-9 bg-card"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer shrink-0">
              <Switch
                checked={onlyAvailable}
                onCheckedChange={setOnlyAvailable}
              />
              Solo disponibles
            </label>
          </div>

          <p className="text-xs text-muted-foreground">
            Mostrando {filteredItems.length} de {activeItems.length} platillos
            {selectedCategoryId !== "all" &&
              categoryMap.get(selectedCategoryId) &&
              ` en ${categoryMap.get(selectedCategoryId)?.name}`}
            {searchQuery.trim() && ` para "${searchQuery.trim()}"`}
            {onlyAvailable && " · solo disponibles"}
          </p>

          {filteredItems.length === 0 ? (
            <Card className="py-14">
              <CardContent className="flex flex-col items-center text-center space-y-3">
                <UtensilsCrossed className="size-6 text-muted-foreground" />
                <p className="text-base font-semibold text-foreground">
                 {searchQuery.trim() ? "No encontramos platillos" : "¡Aún no tienes platillos!"}
                  </p>
                <p className="text-sm text-muted-foreground">
                  {searchQuery.trim()
                  ? `No hay resultados para "${searchQuery.trim()}". Intenta con otro nombre.`
                  : "Agrega tu primer platillo para comenzar a crear tu menú."}
                </p>
                <Button size="sm" variant="outline" onClick={openNewItem}>
                  <Plus className="size-3.5" />
                  Agregar platillo
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2.5">
              {filteredItems.map((item) => {
                const cat = categoryMap.get(item.category_id);
                return (
                  <Card
                    key={item.id}
                    className={`py-0 transition-opacity ${
                      !item.is_available ? "opacity-65" : ""
                    }`}
                  >
                    <div className="flex items-center gap-3.5 p-3">
                      <div className="size-16 rounded-lg overflow-hidden bg-muted shrink-0">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="size-full object-cover"
                          />
                        ) : (
                          <div className="size-full flex items-center justify-center text-muted-foreground">
                            <UtensilsCrossed className="size-5 opacity-40" />
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="font-medium text-sm truncate">
                            {item.name}
                          </h3>
                          <span className="font-mono font-semibold text-sm shrink-0">
                            {formatPrice(
                              item.price,
                              activeRestaurant.currency_symbol
                            )}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {cat && (
                            <Select
                              value={item.category_id}
                              onValueChange={(value) => {
                                updateMenuItem(item.id, { category_id: value });
                                toast.success(
                                  `Movido a ${categoryMap.get(value)?.name ?? "otra categoría"}`
                                );
                              }}
                            >
                              <SelectTrigger
                                className="h-6 w-auto gap-1 px-2 py-0 text-xs text-muted-foreground shadow-none"
                                title="Cambiar categoría"
                              >
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {activeCategories.map((option) => (
                                  <SelectItem key={option.id} value={option.id}>
                                    {option.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          )}
                          {item.tag_codes.map((code) => {
                            const tag = DIETARY_TAGS.find(
                              (t) => t.code === code
                            );
                            if (!tag) return null;
                            return (
                              <span
                                key={code}
                                className="rounded-full px-1.5 py-0.5 text-[10px] font-medium"
                                style={{
                                  color: tag.color,
                                  backgroundColor: `${tag.color}14`,
                                }}
                              >
                                {tag.label}
                              </span>
                            );
                          })}
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-1">
                          <div className="flex items-center gap-4">
                            <label
                              className="inline-flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer"
                              title={
                                item.is_available
                                  ? "Visible en la carta. Desactiva para marcar como agotado"
                                  : "Agotado. Activa para mostrarlo como disponible"
                              }
                            >
                              <Switch
                                checked={item.is_available}
                                onCheckedChange={(checked) =>
                                  updateMenuItem(item.id, {
                                    is_available: checked,
                                  })
                                }
                              />
                              {item.is_available ? "Disponible" : "Agotado"}
                            </label>
                            <button
                              type="button"
                              onClick={() =>
                                updateMenuItem(item.id, {
                                  is_featured: !item.is_featured,
                                })
                              }
                              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-amber-500 cursor-pointer transition-colors"
                              title={
                                item.is_featured
                                  ? "Quitar de destacados"
                                  : "Marcar como destacado"
                              }
                            >
                              <Star
                                className={`size-4 ${
                                  item.is_featured
                                    ? "fill-amber-500 text-amber-500"
                                    : ""
                                }`}
                              />
                              {item.is_featured ? "Destacado" : "Destacar"}
                            </button>
                          </div>

                          <div className="flex items-center gap-0.5 ml-auto self-end">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7"
                              onClick={() => openEditItem(item)}
                              title="Editar"
                            >
                              <Pencil className="size-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-7 text-muted-foreground hover:text-destructive"
                              onClick={() => {
                                deleteMenuItem(item.id);
                                toast.success("Eliminado");
                              }}
                              title="Eliminar"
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

      <Dialog open={catDialogOpen} onOpenChange={setCatDialogOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Editar categoría" : "Nueva categoría"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveCategory} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="cat-name">Nombre</Label>
              <Input
                id="cat-name"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cat-desc">Descripción</Label>
              <Textarea
                id="cat-desc"
                rows={2}
                value={catDesc}
                onChange={(e) => setCatDesc(e.target.value)}
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="cat-active" className="cursor-pointer">
                Visible
              </Label>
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
              <Button type="submit">Guardar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={itemDialogOpen} onOpenChange={setItemDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Editar platillo" : "Nuevo platillo"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSaveItem} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="item-name">Nombre</Label>
                <Input
                  id="item-name"
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Categoría</Label>
                <Select value={itemCategoryId} onValueChange={setItemCategoryId}>
                  <SelectTrigger>
                    <SelectValue />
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
                <div className="space-y-1.5">
                  <Label htmlFor="item-price">
                    Precio ({activeRestaurant.currency_symbol})
                  </Label>
                  <Input
                    id="item-price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="item-prep">Min</Label>
                  <Input
                    id="item-prep"
                    type="number"
                    min="1"
                    value={itemPrepTime}
                    onChange={(e) => setItemPrepTime(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="item-desc">Descripción</Label>
              <Textarea
                id="item-desc"
                rows={2}
                value={itemDesc}
                onChange={(e) => setItemDesc(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="item-img">Imagen (URL)</Label>
              <Input
                id="item-img"
                type="url"
                placeholder="https://..."
                value={itemImageUrl}
                onChange={(e) => setItemImageUrl(e.target.value)}
              />
              <div className="flex flex-wrap gap-1.5">
                {DISH_IMAGE_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => setItemImageUrl(p.url)}
                    className="text-[11px] px-2 py-0.5 rounded border text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Etiquetas</Label>
              <div className="flex flex-wrap gap-1.5">
                {DIETARY_TAGS.map((tag) => {
                  const active = itemTags.includes(tag.code);
                  return (
                    <button
                      key={tag.code}
                      type="button"
                      onClick={() => toggleTag(tag.code)}
                      className="px-2.5 py-1 rounded-full text-xs border transition-all cursor-pointer"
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

            <div className="flex items-center justify-between gap-4 pt-1">
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <Switch
                  checked={itemAvailable}
                  onCheckedChange={setItemAvailable}
                />
                Disponible
              </label>
              <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                <Switch
                  checked={itemFeatured}
                  onCheckedChange={setItemFeatured}
                />
                Destacado
              </label>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setItemDialogOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit">Guardar</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
