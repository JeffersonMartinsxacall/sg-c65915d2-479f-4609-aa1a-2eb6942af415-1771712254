import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { foodService } from "@/services/foodService";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { 
  Store, 
  DollarSign, 
  ShoppingBag, 
  Star, 
  Clock,
  CheckCircle,
  XCircle,
  ChefHat,
  Bell,
  Plus,
  Edit,
  Trash2,
  Package,
  Percent,
  TrendingUp,
  Users
} from "lucide-react";

type Restaurant = {
  id: string;
  name: string;
  logo_url?: string;
};

type FoodOrder = {
  id: string;
  order_number: string;
  customer_id: string;
  items: any[];
  subtotal: number;
  delivery_fee: number;
  total: number;
  delivery_address: string;
  delivery_instructions?: string;
  status: string;
  created_at: string;
  profiles?: {
    full_name?: string | null;
  } | null;
};

type MenuItem = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  image_url?: string | null;
  is_available: boolean;
  is_featured: boolean;
  category_id?: string | null;
  preparation_time?: number | null;
};

type MenuCategory = {
  id: string;
  name: string;
  description?: string;
  display_order: number;
};

type Stats = {
  todaySales: number;
  todayOrders: number;
  avgRating: number;
  pendingOrders: number;
};

export default function RestaurantDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [stats, setStats] = useState<Stats>({ todaySales: 0, todayOrders: 0, avgRating: 0, pendingOrders: 0 });
  const [orders, setOrders] = useState<FoodOrder[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [activeTab, setActiveTab] = useState("orders");
  const [selectedOrder, setSelectedOrder] = useState<FoodOrder | null>(null);
  const [isAddItemDialogOpen, setIsAddItemDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);

  // Form states para novo item
  const [newItem, setNewItem] = useState({
    name: "",
    description: "",
    price: "",
    category_id: "",
    preparation_time: "",
    is_available: true,
    is_featured: false,
  });

  useEffect(() => {
    loadRestaurantData();
  }, []);

  useEffect(() => {
    if (restaurant) {
      loadOrders();
      loadMenuItems();
      loadCategories();
      subscribeToNewOrders();
    }
  }, [restaurant]);

  async function loadRestaurantData() {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/");
        return;
      }

      // Buscar restaurante do usuário logado
      const { data, error } = await supabase
        .from("restaurants")
        .select("id, name, logo_url")
        .eq("manager_id", session.user.id)
        .single();

      if (error) throw error;

      setRestaurant(data);
      await loadStats(data.id);
    } catch (error) {
      console.error("Error loading restaurant:", error);
      toast({
        title: "Erro",
        description: "Você precisa ter um restaurante cadastrado",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function loadStats(restaurantId: string) {
    try {
      // Buscar pedidos de hoje
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const { data: todayOrders } = await supabase
        .from("food_orders")
        .select("total, status")
        .eq("restaurant_id", restaurantId)
        .gte("created_at", today.toISOString());

      const todaySales = todayOrders?.reduce((sum, o) => sum + o.total, 0) || 0;
      const todayOrdersCount = todayOrders?.length || 0;
      const pendingOrders = todayOrders?.filter(o => o.status === "pending").length || 0;

      // Buscar avaliação média
      const { data: restaurant } = await supabase
        .from("restaurants")
        .select("rating")
        .eq("id", restaurantId)
        .single();

      setStats({
        todaySales,
        todayOrders: todayOrdersCount,
        avgRating: restaurant?.rating || 0,
        pendingOrders,
      });
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  }

  async function loadOrders() {
    if (!restaurant) return;

    try {
      const ordersData = await foodService.getRestaurantOrders(restaurant.id) as any;
      // Conversão forçada de tipos para compatibilidade com Json
      const rawOrders: any[] = (Array.isArray(ordersData) ? ordersData : []) as any[];
      // @ts-expect-error - Supabase deep type instantiation issue, safely typed at runtime
      const typedOrders: FoodOrder[] = rawOrders.map((order: any) => {
        return {
          id: order.id,
          order_number: order.order_number,
          customer_id: order.customer_id,
          items: Array.isArray(order.items) ? order.items : [],
          subtotal: order.subtotal,
          delivery_fee: order.delivery_fee,
          total: order.total,
          delivery_address: order.delivery_address,
          delivery_instructions: order.delivery_instructions,
          status: order.status,
          created_at: order.created_at,
          profiles: Array.isArray(order.profiles) ? order.profiles[0] : order.profiles
        };
      });
      setOrders(typedOrders);
    } catch (error) {
      console.error("Error loading orders:", error);
    }
  }

  async function loadMenuItems() {
    if (!restaurant) return;

    try {
      const itemsData: any = await foodService.getMenuItems(restaurant.id);
      // Garantir que todos os campos obrigatórios estejam presentes
      const rawItems: any[] = (Array.isArray(itemsData) ? itemsData : []) as any[];
      const typedItems: MenuItem[] = rawItems.map((item: any) => {
        return {
          id: item.id,
          name: item.name,
          description: item.description,
          price: item.price,
          image_url: item.image_url,
          is_available: item.is_available ?? true,
          is_featured: item.is_featured ?? false,
          category_id: item.category_id,
          preparation_time: item.preparation_time
        };
      });
      setMenuItems(typedItems);
    } catch (error) {
      console.error("Error loading menu items:", error);
    }
  }

  async function loadCategories() {
    if (!restaurant) return;

    try {
      const cats = await foodService.getMenuCategories(restaurant.id);
      setCategories(cats);
    } catch (error) {
      console.error("Error loading categories:", error);
    }
  }

  function subscribeToNewOrders() {
    if (!restaurant) return;

    const channel = supabase
      .channel(`restaurant-orders-${restaurant.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "food_orders",
          filter: `restaurant_id=eq.${restaurant.id}`,
        },
        (payload) => {
          toast({
            title: "🔔 Novo Pedido!",
            description: `Pedido #${payload.new.order_number} recebido`,
          });
          loadOrders();
          loadStats(restaurant.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }

  async function handleOrderAction(orderId: string, newStatus: string) {
    try {
      await foodService.updateOrderStatus(orderId, newStatus);
      
      toast({
        title: "Sucesso",
        description: getStatusMessage(newStatus),
      });

      loadOrders();
      loadStats(restaurant!.id);
    } catch (error) {
      console.error("Error updating order:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o pedido",
        variant: "destructive",
      });
    }
  }

  function getStatusMessage(status: string) {
    const messages: Record<string, string> = {
      accepted: "Pedido aceito com sucesso!",
      preparing: "Pedido em preparo",
      ready: "Pedido pronto para retirada",
      cancelled: "Pedido cancelado",
    };
    return messages[status] || "Status atualizado";
  }

  async function handleCreateMenuItem() {
    if (!restaurant) return;

    try {
      const itemData = {
        restaurant_id: restaurant.id,
        name: newItem.name,
        description: newItem.description || null,
        price: parseFloat(newItem.price),
        category_id: newItem.category_id || null,
        preparation_time: newItem.preparation_time ? parseInt(newItem.preparation_time) : null,
        is_available: newItem.is_available,
        is_featured: newItem.is_featured,
      };

      await foodService.createMenuItem(itemData);

      toast({
        title: "Sucesso",
        description: "Item adicionado ao menu!",
      });

      setIsAddItemDialogOpen(false);
      setNewItem({
        name: "",
        description: "",
        price: "",
        category_id: "",
        preparation_time: "",
        is_available: true,
        is_featured: false,
      });
      loadMenuItems();
    } catch (error) {
      console.error("Error creating menu item:", error);
      toast({
        title: "Erro",
        description: "Não foi possível adicionar o item",
        variant: "destructive",
      });
    }
  }

  async function handleToggleItemAvailability(itemId: string, isAvailable: boolean) {
    try {
      await foodService.updateMenuItem(itemId, { is_available: isAvailable });
      toast({
        title: "Sucesso",
        description: isAvailable ? "Item disponibilizado" : "Item indisponível",
      });
      loadMenuItems();
    } catch (error) {
      console.error("Error updating item:", error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o item",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteMenuItem(itemId: string) {
    if (!confirm("Tem certeza que deseja remover este item?")) return;

    try {
      await foodService.deleteMenuItem(itemId);
      toast({
        title: "Sucesso",
        description: "Item removido do menu",
      });
      loadMenuItems();
    } catch (error) {
      console.error("Error deleting item:", error);
      toast({
        title: "Erro",
        description: "Não foi possível remover o item",
        variant: "destructive",
      });
    }
  }

  function getStatusBadge(status: string) {
    const variants: Record<string, { color: string; label: string }> = {
      pending: { color: "bg-yellow-500", label: "Aguardando" },
      accepted: { color: "bg-blue-500", label: "Aceito" },
      preparing: { color: "bg-purple-500", label: "Preparando" },
      ready: { color: "bg-orange-500", label: "Pronto" },
      picked_up: { color: "bg-indigo-500", label: "Saiu para Entrega" },
      delivered: { color: "bg-green-500", label: "Entregue" },
      cancelled: { color: "bg-red-500", label: "Cancelado" },
    };

    const info = variants[status] || { color: "bg-gray-500", label: status };
    return (
      <Badge className={`${info.color} text-white`}>
        {info.label}
      </Badge>
    );
  }

  const pendingOrders = orders.filter(o => o.status === "pending");
  const activeOrders = orders.filter(o => ["accepted", "preparing", "ready"].includes(o.status));
  const completedOrders = orders.filter(o => ["delivered", "cancelled"].includes(o.status));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Acesso Negado</CardTitle>
            <CardDescription>Você precisa ter um restaurante cadastrado</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => router.push("/")}>Voltar ao Início</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <SEO title={`Dashboard - ${restaurant.name}`} />
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                {restaurant.logo_url && (
                  <img
                    src={restaurant.logo_url}
                    alt={restaurant.name}
                    className="w-16 h-16 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                )}
                <div>
                  <h1 className="text-3xl font-black text-gray-900">{restaurant.name}</h1>
                  <p className="text-gray-600">Painel do Restaurante</p>
                </div>
              </div>
              <Button onClick={() => router.push("/")}>
                Voltar ao App
              </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Vendas Hoje</p>
                      <p className="text-2xl font-bold text-green-600">
                        R$ {stats.todaySales.toFixed(2)}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-green-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Pedidos Hoje</p>
                      <p className="text-2xl font-bold text-blue-600">
                        {stats.todayOrders}
                      </p>
                    </div>
                    <ShoppingBag className="w-8 h-8 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Avaliação</p>
                      <p className="text-2xl font-bold text-yellow-600">
                        {stats.avgRating.toFixed(1)} ⭐
                      </p>
                    </div>
                    <Star className="w-8 h-8 text-yellow-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Aguardando</p>
                      <p className="text-2xl font-bold text-orange-600">
                        {stats.pendingOrders}
                      </p>
                    </div>
                    <Bell className="w-8 h-8 text-orange-500" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </motion.div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="orders">
                <ShoppingBag className="w-4 h-4 mr-2" />
                Pedidos
              </TabsTrigger>
              <TabsTrigger value="menu">
                <ChefHat className="w-4 h-4 mr-2" />
                Menu
              </TabsTrigger>
              <TabsTrigger value="analytics">
                <TrendingUp className="w-4 h-4 mr-2" />
                Análises
              </TabsTrigger>
            </TabsList>

            {/* Pedidos Tab */}
            <TabsContent value="orders">
              <div className="space-y-6">
                {/* Pedidos Pendentes */}
                {pendingOrders.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Bell className="w-5 h-5 text-orange-500" />
                        Novos Pedidos ({pendingOrders.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {pendingOrders.map((order) => (
                          <motion.div
                            key={order.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="border rounded-lg p-4 bg-yellow-50"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <p className="font-bold text-lg">#{order.order_number}</p>
                                <p className="text-sm text-gray-600">
                                  {order.profiles?.full_name || "Cliente"}
                                </p>
                                <p className="text-sm text-gray-500">
                                  {new Date(order.created_at).toLocaleString("pt-BR")}
                                </p>
                              </div>
                              {getStatusBadge(order.status)}
                            </div>

                            <div className="mb-3">
                              <p className="text-sm font-semibold mb-2">Itens:</p>
                              {order.items.map((item: any, idx: number) => (
                                <p key={idx} className="text-sm text-gray-700">
                                  {item.quantity}x {item.name} - R$ {item.price.toFixed(2)}
                                  {item.observations && (
                                    <span className="text-gray-500 italic"> ({item.observations})</span>
                                  )}
                                </p>
                              ))}
                            </div>

                            <div className="mb-3">
                              <p className="text-sm"><strong>Endereço:</strong> {order.delivery_address}</p>
                              {order.delivery_instructions && (
                                <p className="text-sm text-gray-600">
                                  <strong>Instruções:</strong> {order.delivery_instructions}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center justify-between pt-3 border-t">
                              <p className="text-lg font-bold text-green-600">
                                Total: R$ {order.total.toFixed(2)}
                              </p>
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleOrderAction(order.id, "cancelled")}
                                >
                                  <XCircle className="w-4 h-4 mr-1" />
                                  Recusar
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleOrderAction(order.id, "accepted")}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Aceitar
                                </Button>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Pedidos Ativos */}
                {activeOrders.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <ChefHat className="w-5 h-5 text-purple-500" />
                        Em Andamento ({activeOrders.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {activeOrders.map((order) => (
                          <div
                            key={order.id}
                            className="border rounded-lg p-4 bg-white"
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div>
                                <p className="font-bold text-lg">#{order.order_number}</p>
                                <p className="text-sm text-gray-600">
                                  {order.profiles?.full_name || "Cliente"}
                                </p>
                              </div>
                              {getStatusBadge(order.status)}
                            </div>

                            <div className="mb-3">
                              {order.items.map((item: any, idx: number) => (
                                <p key={idx} className="text-sm text-gray-700">
                                  {item.quantity}x {item.name}
                                </p>
                              ))}
                            </div>

                            <div className="flex items-center justify-end gap-2">
                              {order.status === "accepted" && (
                                <Button
                                  size="sm"
                                  onClick={() => handleOrderAction(order.id, "preparing")}
                                >
                                  <ChefHat className="w-4 h-4 mr-1" />
                                  Iniciar Preparo
                                </Button>
                              )}
                              {order.status === "preparing" && (
                                <Button
                                  size="sm"
                                  onClick={() => handleOrderAction(order.id, "ready")}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1" />
                                  Marcar como Pronto
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Pedidos Concluídos */}
                {completedOrders.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Package className="w-5 h-5 text-gray-500" />
                        Histórico ({completedOrders.length})
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {completedOrders.slice(0, 10).map((order) => (
                          <div
                            key={order.id}
                            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                          >
                            <div>
                              <p className="font-semibold">#{order.order_number}</p>
                              <p className="text-sm text-gray-600">
                                {new Date(order.created_at).toLocaleDateString("pt-BR")}
                              </p>
                            </div>
                            <div className="text-right">
                              {getStatusBadge(order.status)}
                              <p className="text-sm font-bold text-green-600 mt-1">
                                R$ {order.total.toFixed(2)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </TabsContent>

            {/* Menu Tab */}
            <TabsContent value="menu">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Gerenciar Menu</CardTitle>
                    <Dialog open={isAddItemDialogOpen} onOpenChange={setIsAddItemDialogOpen}>
                      <DialogTrigger asChild>
                        <Button>
                          <Plus className="w-4 h-4 mr-2" />
                          Adicionar Item
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl">
                        <DialogHeader>
                          <DialogTitle>Novo Item do Menu</DialogTitle>
                          <DialogDescription>
                            Adicione um novo item ao seu menu
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label>Nome *</Label>
                            <Input
                              value={newItem.name}
                              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                              placeholder="Ex: Pizza Margherita"
                            />
                          </div>
                          <div>
                            <Label>Descrição</Label>
                            <Textarea
                              value={newItem.description}
                              onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
                              placeholder="Descreva o item..."
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Preço (R$) *</Label>
                              <Input
                                type="number"
                                step="0.01"
                                value={newItem.price}
                                onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
                                placeholder="0.00"
                              />
                            </div>
                            <div>
                              <Label>Tempo de Preparo (min)</Label>
                              <Input
                                type="number"
                                value={newItem.preparation_time}
                                onChange={(e) => setNewItem({ ...newItem, preparation_time: e.target.value })}
                                placeholder="30"
                              />
                            </div>
                          </div>
                          <div>
                            <Label>Categoria</Label>
                            <Select
                              value={newItem.category_id}
                              onValueChange={(value) => setNewItem({ ...newItem, category_id: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Selecione..." />
                              </SelectTrigger>
                              <SelectContent>
                                {categories.map((cat) => (
                                  <SelectItem key={cat.id} value={cat.id}>
                                    {cat.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={newItem.is_available}
                                onCheckedChange={(checked) => setNewItem({ ...newItem, is_available: checked })}
                              />
                              <Label>Disponível</Label>
                            </div>
                            <div className="flex items-center gap-2">
                              <Switch
                                checked={newItem.is_featured}
                                onCheckedChange={(checked) => setNewItem({ ...newItem, is_featured: checked })}
                              />
                              <Label>Destaque</Label>
                            </div>
                          </div>
                          <Button
                            className="w-full"
                            onClick={handleCreateMenuItem}
                            disabled={!newItem.name || !newItem.price}
                          >
                            Adicionar Item
                          </Button>
                        </div>
                      </DialogContent>
                    </Dialog>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {menuItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-4 border rounded-lg"
                      >
                        <div className="flex items-center gap-4">
                          {item.image_url && (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="w-16 h-16 rounded-lg object-cover"
                            />
                          )}
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold">{item.name}</p>
                              {item.is_featured && (
                                <Badge variant="outline" className="text-yellow-600">
                                  Destaque
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600">{item.description}</p>
                            <p className="text-sm font-bold text-green-600 mt-1">
                              R$ {item.price.toFixed(2)}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={item.is_available}
                            onCheckedChange={(checked) => handleToggleItemAvailability(item.id, checked)}
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteMenuItem(item.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Analytics Tab */}
            <TabsContent value="analytics">
              <Card>
                <CardHeader>
                  <CardTitle>Análises e Relatórios</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-12">
                    <TrendingUp className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">Relatórios em breve...</p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}