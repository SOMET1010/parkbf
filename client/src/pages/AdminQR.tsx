import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import QRCode from "react-qr-code";
import { Download, Printer } from "lucide-react";

export default function AdminQR() {
  const { user, isAuthenticated } = useAuth();
  const { data: parkings, isLoading } = trpc.parkings.list.useQuery();

  const handlePrint = (parkingId: number) => {
    const printWindow = window.open('', '_blank');
    const qrElement = document.getElementById(`qr-${parkingId}`);
    
    if (printWindow && qrElement) {
      printWindow.document.write(`
        <html>
          <head>
            <title>QR Code - Parking</title>
            <style>
              body {
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                font-family: Arial, sans-serif;
                padding: 20px;
              }
              .qr-container {
                text-align: center;
                page-break-after: always;
              }
              h1 {
                font-size: 32px;
                margin-bottom: 10px;
                color: #dc2626;
              }
              h2 {
                font-size: 24px;
                margin-bottom: 30px;
                color: #16a34a;
              }
              .qr-code {
                margin: 30px 0;
              }
              .instructions {
                font-size: 18px;
                margin-top: 30px;
                max-width: 600px;
              }
              @media print {
                body { margin: 0; }
              }
            </style>
          </head>
          <body>
            <div class="qr-container">
              ${qrElement.innerHTML}
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }
  };

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-destructive">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Accès Refusé</CardTitle>
            <CardDescription>
              Seuls les administrateurs peuvent accéder à cette page.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">QR Codes des Parkings</h1>
          <p className="text-muted-foreground">
            Imprimez ces QR codes et affichez-les dans chaque parking pour que les clients puissent payer facilement.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {parkings?.map((parking) => {
            const qrUrl = `${window.location.origin}/parking/${parking.id}`;
            
            return (
              <Card key={parking.id} className="overflow-hidden">
                <CardHeader className="bg-gradient-to-br from-red-600 via-yellow-400 to-green-600 text-white">
                  <CardTitle className="text-xl">{parking.name}</CardTitle>
                  <CardDescription className="text-white/90 text-sm">
                    {parking.address}
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                  <div id={`qr-${parking.id}`} className="bg-white p-6 rounded-lg flex flex-col items-center">
                    <h1 className="text-3xl font-black text-red-600 mb-2">ParkBF</h1>
                    <h2 className="text-xl font-bold text-green-600 mb-4">{parking.name}</h2>
                    <div className="bg-white p-4 rounded-lg">
                      <QRCode
                        value={qrUrl}
                        size={200}
                        level="H"
                        className="mx-auto"
                      />
                    </div>
                    <div className="mt-4 text-center">
                      <p className="text-lg font-bold mb-2">Scannez pour payer</p>
                      <p className="text-sm text-muted-foreground">
                        1. Scannez ce code<br/>
                        2. Choisissez votre véhicule<br/>
                        3. Payez et recevez votre code
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => handlePrint(parking.id)}
                    >
                      <Printer className="w-4 h-4 mr-2" />
                      Imprimer
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        const canvas = document.querySelector(`#qr-${parking.id} canvas`) as HTMLCanvasElement;
                        if (canvas) {
                          const url = canvas.toDataURL("image/png");
                          const link = document.createElement('a');
                          link.download = `qr-${parking.name.replace(/\s+/g, '-')}.png`;
                          link.href = url;
                          link.click();
                        }
                      }}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Télécharger
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}
