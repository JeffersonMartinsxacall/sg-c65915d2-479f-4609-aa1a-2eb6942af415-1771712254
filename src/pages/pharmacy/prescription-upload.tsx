import { useRouter } from "next/router";
import { Header } from "@/components/Header";
import { PrescriptionUpload } from "@/components/PrescriptionUpload";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function PrescriptionUploadPage() {
  const router = useRouter();

  const handleUploadSuccess = (data: any) => {
    // Redirecionar para o carrinho após upload com sucesso
    // Opcional: Adicionar os medicamentos detectados ao carrinho
    router.push("/pharmacy/cart");
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <Header onLoginClick={() => {}} onCitySelect={() => {}} />

      <main className="container mx-auto px-4 py-6">
        <Button 
          variant="ghost" 
          onClick={() => router.back()}
          className="mb-6 hover:bg-gray-100"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>

        <div className="max-w-3xl mx-auto">
          <div className="mb-8 text-center">
            <h1 className="text-2xl font-bold mb-2">Enviar Receita Digital</h1>
            <p className="text-gray-600">
              Tire uma foto ou faça upload da sua receita médica. 
              Nossa inteligência artificial irá ler os dados para agilizar seu pedido.
            </p>
          </div>

          <PrescriptionUpload onUploadSuccess={handleUploadSuccess} />

          <div className="mt-8 bg-blue-50 p-6 rounded-xl border border-blue-100">
            <h3 className="font-semibold text-blue-900 mb-2">Como funciona?</h3>
            <ul className="list-disc list-inside space-y-2 text-sm text-blue-800">
              <li>Envie uma foto clara e legível da receita</li>
              <li>O sistema identifica automaticamente o médico, paciente e medicamentos</li>
              <li>Um farmacêutico validará a receita antes da entrega</li>
              <li>Para medicamentos controlados, a receita física pode ser recolhida na entrega</li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}