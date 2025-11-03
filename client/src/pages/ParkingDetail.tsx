import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Bike, Car, Truck, QrCode, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { toast } from "sonner";
import QRCode from "react-qr-code";

export default function ParkingDetail() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  
  const [vehicleType, setVehicleType] = useState<"velo" | "moto" | "voiture">("moto");
  const [paymentMethod, setPaymentMethod] = useState<"orange_money" | "moov_money">("orange_money");

  const [showTicket, setShowTicket] = useState(false);
  const [ticketData, setTicketData] = useState<{ qrCode: string; ticketCode: string; expiresAt: Date } | null>(null);

  const parkingId = parseInt(id || "0");
  
  // Si on arrive via scan QR, l'ID du parking est dans l'URL
  const urlParams = new URLSearchParams(window.location.search);
  const qrParkingId = urlParams.get('parking');
  const effectiveParkingId = qrParkingId ? parseInt(qrParkingId) : parkingId;
  
  const { data: parking, isLoading: parkingLoading } = trpc.parkings.getById.useQuery({ id: parkingId });
  const { data: tarif, isLoading: tarifLoading } = trpc.tarifs.getByType.useQuery(
    { 
      parkingType: parking?.type || "autre", 
      vehicleType 
    },
    { enabled: !!parking }
  );

  const createTransaction = trpc.transactions.create.useMutation({
    onSuccess: (data) => {
      setTicketData({
        qrCode: data.qrCode,
        ticketCode: data.ticketCode,
        expiresAt: data.expiresAt,
      });
      setShowTicket(true);
      toast.success("Paiement effectué avec succès!");
    },
    onError: (error) => {
      toast.error("Erreur lors du paiement: " + error.message);
    },
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Connexion requise</CardTitle>
            <CardDescription>
              Vous devez être connecté pour effectuer un paiement.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (parkingLoading || tarifLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!parking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Parking introuvable</CardTitle>
            <CardDescription>
              Le parking demandé n'existe pas.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/parkings">
              <Button className="w-full">Retour aux parkings</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const handlePayment = () => {
    if (!tarif) {
      toast.error("Tarif non disponible");
      return;
    }

    createTransaction.mutate({
      parkingId: parking.id,
      vehicleType,
      amount: tarif.prixUnitaire,
      paymentMethod,
      durationHours: 24,

    });
  };

  if (showTicket && ticketData) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="container flex h-16 items-center gap-4">
            <Link href="/mes-tickets">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold">Votre ticket</h1>
          </div>
        </header>

        <main className="container py-8">
          <Card className="max-w-md mx-auto">
            <CardHeader className="text-center">
              <div className="w-16 h-16 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-accent" />
              </div>
              <CardTitle>Véhicule déposé !</CardTitle>
              <CardDescription>
                Conservez ce ticket pour récupérer votre véhicule
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-gradient-to-br from-red-600 via-yellow-400 to-green-600 p-2 rounded-2xl">
                <div className="bg-white p-8 rounded-xl text-center">
                  <p className="text-lg text-muted-foreground mb-3">Votre numéro de ticket</p>
                  <p className="text-7xl font-black text-primary tracking-widest mb-6">{ticketData.ticketCode}</p>
                  <p className="text-sm text-muted-foreground mb-4">Dites ce numéro au parqueur</p>
                  <div className="border-t pt-4 mt-4">
                    <p className="text-xs text-muted-foreground mb-2">Ou scannez ce QR code</p>
                    <div className="flex items-center justify-center">
                      <QRCode value={ticketData.qrCode} size={150} />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="bg-muted/30 rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Parking:</span>
                  <span className="font-medium">{parking.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Véhicule:</span>
                  <span className="font-medium capitalize">{vehicleType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Montant payé:</span>
                  <span className="font-medium text-accent">{tarif?.prixUnitaire} FCFA</span>
                </div>
              </div>

              <div className="pt-4 space-y-2">
                <Link href="/mes-tickets">
                  <Button className="w-full">Voir tous mes tickets</Button>
                </Link>
                <Link href="/parkings">
                  <Button variant="outline" className="w-full">Retour aux parkings</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center gap-4">
          <Link href="/parkings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold">Paiement du stationnement</h1>
        </div>
      </header>

      <main className="container py-8">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Parking Info */}
          <Card>
            <CardHeader>
              <CardTitle>{parking.name}</CardTitle>
              <CardDescription>{parking.address}</CardDescription>
            </CardHeader>
          </Card>

          {/* Vehicle Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Quel type de véhicule ?</CardTitle>
              <CardDescription>
                Choisissez simplement le type
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setVehicleType("velo")}
                  className={`p-6 rounded-xl border-2 transition-all ${
                    vehicleType === "velo"
                      ? "border-primary bg-primary/10 shadow-lg"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex flex-col items-center gap-3">
                    <Bike className="w-16 h-16" />
                    <span className="text-lg font-bold">Vélo</span>
                    <span className="text-sm font-semibold text-primary">
                      {tarif?.vehicleType === "velo" ? `${tarif.prixUnitaire} F` : "-"}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setVehicleType("moto")}
                  className={`p-6 rounded-xl border-2 transition-all ${
                    vehicleType === "moto"
                      ? "border-primary bg-primary/10 shadow-lg"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex flex-col items-center gap-3">
                    <Car className="w-16 h-16" />
                    <span className="text-lg font-bold">Moto</span>
                    <span className="text-sm font-semibold text-primary">
                      {tarif?.vehicleType === "moto" ? `${tarif.prixUnitaire} F` : "-"}
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setVehicleType("voiture")}
                  className={`p-6 rounded-xl border-2 transition-all ${
                    vehicleType === "voiture"
                      ? "border-primary bg-primary/10 shadow-lg"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="flex flex-col items-center gap-3">
                    <Truck className="w-16 h-16" />
                    <span className="text-lg font-bold">Voiture</span>
                    <span className="text-sm font-semibold text-primary">
                      {tarif?.vehicleType === "voiture" ? `${tarif.prixUnitaire} F` : "-"}
                    </span>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle>Comment payer ?</CardTitle>
              <CardDescription>
                Sélectionnez votre méthode
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setPaymentMethod("orange_money")}
                  className={`p-8 rounded-xl border-2 transition-all ${
                    paymentMethod === "orange_money"
                      ? "border-orange-500 bg-orange-50 shadow-lg"
                      : "border-border hover:border-orange-300"
                  }`}
                >
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center text-white shadow-lg">
                      <span className="text-3xl font-black">OM</span>
                    </div>
                    <span className="text-xl font-bold text-orange-600">Orange Money</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod("moov_money")}
                  className={`p-8 rounded-xl border-2 transition-all ${
                    paymentMethod === "moov_money"
                      ? "border-blue-600 bg-blue-50 shadow-lg"
                      : "border-border hover:border-blue-300"
                  }`}
                >
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white shadow-lg">
                      <span className="text-3xl font-black">MM</span>
                    </div>
                    <span className="text-xl font-bold text-blue-600">Moov Money</span>
                  </div>
                </button>
              </div>
            </CardContent>
          </Card>

          {/* Summary & Payment */}
          <Card>
            <CardHeader>
              <CardTitle>Récapitulatif</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Type de véhicule:</span>
                  <span className="font-medium capitalize">{vehicleType}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Durée:</span>
                  <span className="font-medium">24 heures</span>
                </div>
                <div className="flex justify-between text-lg font-bold pt-2 border-t">
                  <span>Total à payer:</span>
                  <span className="text-primary">{tarif?.prixUnitaire || 0} FCFA</span>
                </div>
              </div>

              <Button 
                className="w-full text-xl py-8" 
                size="lg"
                onClick={handlePayment}
                disabled={createTransaction.isPending}
              >
                {createTransaction.isPending ? (
                  <>
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white mr-3"></div>
                    Paiement en cours...
                  </>
                ) : (
                  <>
                    <Car className="w-8 h-8 mr-3" />
                    Déposer mon véhicule
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
