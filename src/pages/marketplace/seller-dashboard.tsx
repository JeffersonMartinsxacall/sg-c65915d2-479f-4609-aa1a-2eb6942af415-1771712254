import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { SEO } from "@/components/SEO";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { marketplaceService } from "@/services/marketplaceService";
import { supabase } from "@/integrations/supabase/client";
import {
  Store,
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Settings,
  Plus,
  Image as ImageIcon,
  CheckCircle,
  AlertCircle,
  BarChart,
  Users,
  Shield,
  Star
} from "lucide-react";

export default function SellerDashboard() {
  const router = useRouter();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stores, setStores] = useState<any[]>([]);
  const [activeStore, setActiveStore] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  // Estados para criação de loja
  const [showCreateStore, setShowCreateStore] = useState(false);
  const [newStoreData, setNewStoreData] = useState({
    name: "",
    description: "",
    categoryId: "",
    phone: "",
    email: "",
    address: "",
    cpfCnpj: ""
  });
  const [storeCategories, setStoreCategories] = useState<any[]>([]);

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login?redirect=/marketplace/seller-dashboard");
      return;
    }
    loadData(user.id);
  };

  const loadData = async (userId: string) => {
    try {
      setLoading(true);
      
      // Buscar categorias de loja
      const categories = await marketplaceService.categories.getStoreCategories();
      setStoreCategories(categories);

      // Buscar lojas do usuário
      const userStores = await marketplaceService.stores.getUserStores(userId);
      setStores(userStores);

      if (userStores.length > 0) {
        setActiveStore(userStores[0]);
        // Carregar produtos da primeira loja
        const storeProducts = await marketplaceService.products.getStoreProducts(userStores[0].id);
        setProducts(storeProducts);
      }
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar suas lojas",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStore = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      if (!newStoreData.name || !newStoreData.categoryId) {
        toast({
          title: "Campos obrigatórios",
          description: "Preencha pelo menos o nome e a categoria da loja",
          variant: "destructive",
        });
        return;
      }

      // Gerar slug simples
      const slug = newStoreData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)+/g, "") + "-" + Math.floor(Math.random() * 1000);

      await marketplaceService.stores.create({
        ownerId: user.id,
        name: newStoreData.name,
        slug,
        categoryId: newStoreData.categoryId,
        description: newStoreData.description,
        phone: newStoreData.phone,
        email: newStoreData.email,
        address: newStoreData.address,
        cpfCnpj: newStoreData.cpfCnpj
      });

      toast({
        title: "✅ Loja criada com sucesso!",
        description: "Agora você pode começar a adicionar produtos.",
      });

      setShowCreateStore(false);
      loadData(user.id);

    } catch (error) {
      console.error("Erro ao criar loja:", error);
      toast({
        title: "Erro",
        description: "Não foi possível criar a loja. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <Store className="w-12 h-12 text-gray-300 mb-4" />
          <div className="h-4 bg-gray-200 rounded w-48 mb-2" />
          <div className="h-4 bg-gray-200 rounded w-32" />
        </div>
      </div>
    );
  }

  // Se não tem lojas e não está criando, mostra tela de boas-vindas
  if (stores.length === 0 && !showCreateStore) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <SEO title="Painel do Vendedor - Marketplace" />
        <Header onLoginClick={() => {}} onCitySelect={() => {}} />
        
        <main className="container mx-auto px-4 py-16 text-center max-w-2xl">
          <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-8">
            <Store className="w-12 h-12 text-blue-600 dark:text-blue-400" />
          </div>
          
          <h1 className="text-4xl font-bold mb-6">Bem-vindo ao Painel do Vendedor</h1>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-10">
            Comece a vender hoje mesmo! Crie sua loja, cadastre produtos e alcance milhares de clientes em todo o Brasil.
          </p>
          
          <div className="grid md:grid-cols-3 gap-6 mb-12 text-left">
            <Card>
              <CardContent className="p-6">
                <CheckCircle className="w-8 h-8 text-green-500 mb-4" />
                <h3 className="font-bold mb-2">Fácil de Usar</h3>
                <p className="text-sm text-gray-500">Painel intuitivo para gerenciar tudo em um só lugar</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <TrendingUp className="w-8 h-8 text-blue-500 mb-4" />
                <h3 className="font-bold mb-2">Venda Mais</h3>
                <p className="text-sm text-gray-500">Ferramentas de marketing e analytics integradas</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <Shield className="w-8 h-8 text-purple-500 mb-4" />
                <h3 className="font-bold mb-2">Segurança</h3>
                <p className="text-sm text-gray-500">Pagamentos seguros e proteção contra fraudes</p>
              </CardContent>
            </Card>
          </div>

          <Button size="lg" onClick={() => setShowCreateStore(true)} className="text-lg px-8">
            <Plus className="w-5 h-5 mr-2" />
            Criar Minha Primeira Loja
          </Button>
        </main>
      </div>
    );
  }

  // Formulário de criação de loja
  if (showCreateStore) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <SEO title="Criar Loja - Marketplace" />
        <Header onLoginClick={() => {}} onCitySelect={() => {}} />
        
        <main className="container mx-auto px-4 py-8 max-w-2xl">
          <Button variant="ghost" onClick={() => setShowCreateStore(false)} className="mb-6">
            ← Voltar
          </Button>
          
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">Criar Nova Loja</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Nome da Loja</Label>
                <Input
                  placeholder="Ex: Eletrônicos do João"
                  value={newStoreData.name}
                  onChange={(e) => setNewStoreData({ ...newStoreData, name: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label>Categoria Principal</Label>
                <select
                  className="w-full h-10 px-3 rounded-md border border-input bg-background text-sm"
                  value={newStoreData.categoryId}
                  onChange={(e) => setNewStoreData({ ...newStoreData, categoryId: e.target.value })}
                >
                  <option value="">Selecione uma categoria</option>
                  {storeCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.icon} {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <Label>Descrição</Label>
                <Textarea
                  placeholder="Conte um pouco sobre sua loja..."
                  value={newStoreData.description}
                  onChange={(e) => setNewStoreData({ ...newStoreData, description: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>CPF ou CNPJ</Label>
                  <Input
                    placeholder="Documento para verificação"
                    value={newStoreData.cpfCnpj}
                    onChange={(e) => setNewStoreData({ ...newStoreData, cpfCnpj: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Telefone / WhatsApp</Label>
                  <Input
                    placeholder="(00) 00000-0000"
                    value={newStoreData.phone}
                    onChange={(e) => setNewStoreData({ ...newStoreData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Endereço Completo</Label>
                <Input
                  placeholder="Rua, Número, Bairro, Cidade - UF"
                  value={newStoreData.address}
                  onChange={(e) => setNewStoreData({ ...newStoreData, address: e.target.value })}
                />
              </div>

              <Button onClick={handleCreateStore} className="w-full" size="lg">
                Criar Loja
              </Button>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <SEO title="Painel do Vendedor - Marketplace" />
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full md:w-64 space-y-6">
            {/* Seletor de Loja */}
            <Card>
              <CardContent className="p-4">
                <Label className="text-xs text-gray-500 mb-2 block">Loja Atual</Label>
                <select
                  className="w-full p-2 border rounded-md mb-4 font-medium"
                  value={activeStore?.id}
                  onChange={(e) => {
                    const store = stores.find(s => s.id === e.target.value);
                    setActiveStore(store);
                    // Recarregar produtos da nova loja selecionada
                    marketplaceService.products.getStoreProducts(store.id).then(setProducts);
                  }}
                >
                  {stores.map(store => (
                    <option key={store.id} value={store.id}>{store.name}</option>
                  ))}
                </select>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={() => setShowCreateStore(true)}
                >
                  <Plus className="w-4 h-4 mr-2" /> Nova Loja
                </Button>
              </CardContent>
            </Card>

            {/* Menu de Navegação (Simulado visualmente com Tabs no conteúdo principal) */}
            <Card>
              <CardContent className="p-2">
                <div className="space-y-1">
                  <Button variant="ghost" className="w-full justify-start font-bold bg-gray-100 dark:bg-gray-800">
                    <BarChart className="w-4 h-4 mr-2" /> Visão Geral
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Package className="w-4 h-4 mr-2" /> Produtos
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <ShoppingBag className="w-4 h-4 mr-2" /> Pedidos
                  </Button>
                  <Button variant="ghost" className="w-full justify-start">
                    <Settings className="w-4 h-4 mr-2" /> Configurações
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Status da Verificação */}
            {activeStore && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">Status da Loja</CardTitle>
                </CardHeader>
                <CardContent>
                  {activeStore.is_verified ? (
                    <div className="flex items-center text-green-600 gap-2">
                      <CheckCircle className="w-5 h-5" />
                      <span className="font-medium">Verificada</span>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="flex items-center text-amber-600 gap-2">
                        <AlertCircle className="w-5 h-5" />
                        <span className="font-medium">Pendente</span>
                      </div>
                      <p className="text-xs text-gray-500">
                        Envie seus documentos para verificar a loja e ganhar o selo de confiança.
                      </p>
                      <Button size="sm" variant="outline" className="w-full">
                        Enviar Documentos
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </aside>

          {/* Conteúdo Principal */}
          <div className="flex-1">
            <div className="mb-8">
              <h1 className="text-3xl font-bold mb-2">{activeStore?.name}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-500">
                <span className="flex items-center">
                  <Package className="w-4 h-4 mr-1" /> {products.length} Produtos
                </span>
                <span className="flex items-center">
                  <Star className="w-4 h-4 mr-1" /> {activeStore?.rating?.toFixed(1) || "5.0"} Avaliação
                </span>
                <span className="flex items-center">
                  <Users className="w-4 h-4 mr-1" /> {activeStore?.total_sales || 0} Vendas
                </span>
              </div>
            </div>

            <Tabs defaultValue="overview">
              <TabsList className="mb-8">
                <TabsTrigger value="overview">Visão Geral</TabsTrigger>
                <TabsTrigger value="products">Produtos</TabsTrigger>
                <TabsTrigger value="orders">Pedidos</TabsTrigger>
                <TabsTrigger value="settings">Configurações</TabsTrigger>
              </TabsList>

              {/* Visão Geral */}
              <TabsContent value="overview">
                <div className="grid md:grid-cols-3 gap-6 mb-8">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-500">Vendas Totais</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">R$ {activeStore?.total_revenue || "0,00"}</div>
                      <p className="text-xs text-green-600 flex items-center mt-1">
                        <TrendingUp className="w-3 h-3 mr-1" /> +15% este mês
                      </p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-500">Pedidos Pendentes</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">0</div>
                      <p className="text-xs text-gray-500 mt-1">Precisa de atenção</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-gray-500">Visitas na Loja</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{activeStore?.views_count || 0}</div>
                      <p className="text-xs text-green-600 flex items-center mt-1">
                        <TrendingUp className="w-3 h-3 mr-1" /> +8% essa semana
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <h3 className="text-lg font-bold mb-4">Últimos Produtos Adicionados</h3>
                {products.length > 0 ? (
                  <div className="grid md:grid-cols-3 gap-4">
                    {products.slice(0, 3).map(product => (
                      <Card key={product.id}>
                        <CardContent className="p-4 flex gap-4">
                          <div className="w-16 h-16 bg-gray-100 rounded-md flex-shrink-0 overflow-hidden">
                            {product.images && product.images[0] ? (
                              <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Package className="w-full h-full p-4 text-gray-300" />
                            )}
                          </div>
                          <div>
                            <h4 className="font-semibold text-sm line-clamp-1">{product.name}</h4>
                            <p className="text-sm font-bold text-blue-600">R$ {product.price.toFixed(2)}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant={product.stock > 0 ? "outline" : "destructive"} className="text-xs">
                                {product.stock > 0 ? `${product.stock} un` : "Esgotado"}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <Card className="bg-gray-50 dark:bg-gray-800 border-dashed">
                    <CardContent className="p-8 text-center">
                      <p className="text-gray-500 mb-4">Você ainda não tem produtos cadastrados.</p>
                      <Button>Adicionar Produto</Button>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              {/* Produtos */}
              <TabsContent value="products">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold">Meus Produtos</h2>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" /> Novo Produto
                  </Button>
                </div>
                
                <div className="space-y-4">
                  {products.map((product) => (
                    <Card key={product.id}>
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="w-16 h-16 bg-gray-100 rounded-md flex-shrink-0 overflow-hidden">
                          {product.images && product.images[0] ? (
                            <img src={product.images[0]} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Package className="w-full h-full p-4 text-gray-300" />
                          )}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold">{product.name}</h3>
                          <p className="text-sm text-gray-500">SKU: {product.sku || "N/A"}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">R$ {product.price.toFixed(2)}</p>
                          <p className="text-sm text-gray-500">{product.stock} em estoque</p>
                        </div>
                        <Button variant="outline" size="sm">Editar</Button>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {products.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                      Nenhum produto encontrado. Clique em "Novo Produto" para começar.
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Pedidos */}
              <TabsContent value="orders">
                <div className="text-center py-12">
                  <ShoppingBag className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">Nenhum pedido ainda</h3>
                  <p className="text-gray-500">Quando você receber pedidos, eles aparecerão aqui.</p>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>
      </main>
    </div>
  );
}