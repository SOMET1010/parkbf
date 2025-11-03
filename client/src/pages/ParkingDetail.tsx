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
  const [vehiclePlate, setVehiclePlate] = useState("");
  const [vehicleDescription, setVehicleDescription] = useState("");
  const [showTicket, setShowTicket] = useState(false);
  const [ticketData, setTicketData] = useState<{ qrCode: string; ticketNumber: string; expiresAt: Date } | null>(null);

  const parkingId = parseInt(id || "0");
  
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
        ticketNumber: data.ticketNumber,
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
      vehiclePlate: vehiclePlate || undefined,
      vehicleDescription: vehicleDescription || undefined,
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
              <div className="bg-gradient-to-br from-red-600 via-yellow-400 to-green-600 p-1 rounded-xl">
                <div className="bg-white p-6 rounded-lg">
                  <div className="text-center mb-4">
                    <p className="text-sm text-muted-foreground mb-2">Numéro de ticket</p>
                    <p className="text-5xl font-bold text-primary tracking-wider">{ticketData.ticketNumber}</p>
                  </div>
                  <div className="flex items-center justify-center">
                    <QRCode value={ticketData.qrCode} size={180} />
                  </div>
                </div>
              </div>
              
              <div className="bg-yellow-50 border-2 border-yellow-400 rounded-lg p-4 text-center">
                <p className="text-lg font-bold text-yellow-900">Ticket N° {ticketData.ticketNumber}</p>
                <p className="text-sm text-yellow-700 mt-1">Présentez ce numéro pour récupérer votre véhicule</p>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Parking:</span>
                  <span className="font-medium">{parking.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Véhicule:</span>
                  <span className="font-medium capitalize">{vehicleType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Montant:</span>
                  <span className="font-medium">{tarif?.prixUnitaire} FCFA</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Valide jusqu'à:</span>
                  <span className="font-medium">
                    {new Date(ticketData.expiresAt).toLocaleString('fr-FR')}
                  </span>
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

          {/* Vehicle Info */}
          <Card>
            <CardHeader>
              <CardTitle>Informations du véhicule</CardTitle>
              <CardDescription>
                Renseignez les informations de votre véhicule pour faciliter sa récupération
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="vehiclePlate">Plaque d'immatriculation (optionnel)</Label>
                <input
                  id="vehiclePlate"
                  type="text"
                  placeholder="Ex: BF 1234 AB"
                  value={vehiclePlate}
                  onChange={(e) => setVehiclePlate(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vehicleDescription">Description du véhicule (optionnel)</Label>
                <input
                  id="vehicleDescription"
                  type="text"
                  placeholder="Ex: Moto rouge Yamaha"
                  value={vehicleDescription}
                  onChange={(e) => setVehicleDescription(e.target.value)}
                  className="w-full px-3 py-2 border rounded-md"
                />
              </div>
            </CardContent>
          </Card>

          {/* Vehicle Type Selection */}
          <Card>
            <CardHeader>
              <CardTitle>Type de véhicule</CardTitle>
              <CardDescription>
                Sélectionnez le type de véhicule que vous déposez
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={vehicleType} onValueChange={(v) => setVehicleType(v as any)}>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent/5 cursor-pointer">
                  <RadioGroupItem value="velo" id="velo" />
                  <Label htmlFor="velo" className="flex items-center gap-3 cursor-pointer flex-1">
                    <Bike className="w-5 h-5" />
                    <span className="flex-1">Vélo</span>
                    <span className="font-semibold">
                      {tarif?.vehicleType === "velo" ? `${tarif.prixUnitaire} FCFA` : "-"}
                    </span>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent/5 cursor-pointer">
                  <RadioGroupItem value="moto" id="moto" />
                  <Label htmlFor="moto" className="flex items-center gap-3 cursor-pointer flex-1">
                    <Car className="w-5 h-5" />
                    <span className="flex-1">Moto</span>
                    <span className="font-semibold">
                      {tarif?.vehicleType === "moto" ? `${tarif.prixUnitaire} FCFA` : "-"}
                    </span>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent/5 cursor-pointer">
                  <RadioGroupItem value="voiture" id="voiture" />
                  <Label htmlFor="voiture" className="flex items-center gap-3 cursor-pointer flex-1">
                    <Truck className="w-5 h-5" />
                    <span className="flex-1">Voiture</span>
                    <span className="font-semibold">
                      {tarif?.vehicleType === "voiture" ? `${tarif.prixUnitaire} FCFA` : "-"}
                    </span>
                  </Label>
                </div>
              </RadioGroup>
            </CardContent>
          </Card>

          {/* Payment Method */}
          <Card>
            <CardHeader>
              <CardTitle>Méthode de paiement</CardTitle>
              <CardDescription>
                Choisissez votre mode de paiement mobile
              </CardDescription>
            </CardHeader>
            <CardContent>
              <RadioGroup value={paymentMethod} onValueChange={(v) => setPaymentMethod(v as any)}>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent/5 cursor-pointer">
                  <RadioGroupItem value="orange_money" id="orange_money" />
                  <Label htmlFor="orange_money" className="cursor-pointer flex-1">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-orange-500 flex items-center justify-center text-white font-bold">
                        OM
                      </div>
                      <span>Orange Money</span>
                    </div>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-4 border rounded-lg hover:bg-accent/5 cursor-pointer">
                  <RadioGroupItem value="moov_money" id="moov_money" />
                  <Label htmlFor="moov_money" className="cursor-pointer flex-1">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold">
                        MM
                      </div>
                      <span>Moov Money</span>
                    </div>
                  </Label>
                </div>
              </RadioGroup>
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
                className="w-full" 
                size="lg"
                onClick={handlePayment}
                disabled={createTransaction.isPending}
              >
                {createTransaction.isPending ? "Paiement en cours..." : "Payer maintenant"}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                En cliquant sur "Payer maintenant", vous acceptez les conditions d'utilisation et confirmez le paiement via {paymentMethod === "orange_money" ? "Orange Money" : "Moov Money"}.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
