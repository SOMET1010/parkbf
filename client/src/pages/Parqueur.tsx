import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ArrowLeft, Check, X, Delete, LogIn, Car, Bike } from "lucide-react";
import { getLoginUrl } from "@/const";

export default function Parqueur() {
  const { user, isAuthenticated, loading } = useAuth();
  const [code, setCode] = useState("");
  const [activeTab, setActiveTab] = useState<"entrees" | "sorties">("entrees");
  const [lastScannedTicket, setLastScannedTicket] = useState<any>(null);

  const parkVehicle = trpc.transactions.parkVehicle.useMutation({
    onSuccess: (data) => {
      toast.success(`Véhicule pris en garde : ${data.transaction.vehicleType.toUpperCase()}`);
      setLastScannedTicket(data.transaction);
      setCode("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const returnVehicle = trpc.transactions.returnVehicle.useMutation({
    onSuccess: (data) => {
      toast.success("Véhicule rendu au client");
      setLastScannedTicket(data.transaction);
      setCode("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleNumberClick = (num: string) => {
    if (code.length < 3) {
      setCode(code + num);
    }
  };

  const handleDelete = () => {
    setCode(code.slice(0, -1));
  };

  const handleClear = () => {
    setCode("");
  };

  const handleValidate = () => {
    if (code.length !== 3) {
      toast.error("Le code doit contenir 3 chiffres");
      return;
    }

    if (activeTab === "entrees") {
      parkVehicle.mutate({ ticketCode: code });
    } else {
      returnVehicle.mutate({ ticketCode: code });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Chargement...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <LogIn className="w-8 h-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Accès Parqueur</CardTitle>
            <CardDescription>
              Connectez-vous pour accéder à l'interface parqueur
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full" size="lg">
              <a href={getLoginUrl()}>Se connecter</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user?.role !== "parqueur" && user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-destructive">
          <CardHeader className="text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-4">
              <X className="w-8 h-8 text-destructive" />
            </div>
            <CardTitle className="text-2xl">Accès Refusé</CardTitle>
            <CardDescription>
              Vous n'avez pas les permissions nécessaires pour accéder à cette page.
              Seuls les parqueurs peuvent utiliser cette interface.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-4">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="text-center">
            <h1 className="text-2xl font-bold">Interface Parqueur</h1>
            <p className="text-sm text-muted-foreground">{user?.name}</p>
          </div>
          <div className="w-10"></div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "entrees" | "sorties")}>
          <TabsList className="grid w-full grid-cols-2 h-14">
            <TabsTrigger value="entrees" className="text-lg font-semibold">
              <Car className="w-5 h-5 mr-2" />
              Entrées
            </TabsTrigger>
            <TabsTrigger value="sorties" className="text-lg font-semibold">
              <Bike className="w-5 h-5 mr-2" />
              Sorties
            </TabsTrigger>
          </TabsList>

          <TabsContent value="entrees" className="space-y-6">
            <Card className="border-green-500/50 bg-green-50 dark:bg-green-950/20">
              <CardHeader>
                <CardTitle className="text-center text-green-700 dark:text-green-400">
                  Prendre un véhicule en garde
                </CardTitle>
                <CardDescription className="text-center">
                  Tapez le code à 3 chiffres du client
                </CardDescription>
              </CardHeader>
            </Card>
          </TabsContent>

          <TabsContent value="sorties" className="space-y-6">
            <Card className="border-blue-500/50 bg-blue-50 dark:bg-blue-950/20">
              <CardHeader>
                <CardTitle className="text-center text-blue-700 dark:text-blue-400">
                  Rendre un véhicule
                </CardTitle>
                <CardDescription className="text-center">
                  Tapez le code à 3 chiffres du client
                </CardDescription>
              </CardHeader>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Dernier ticket validé */}
        {lastScannedTicket && (
          <Card className="border-2 border-primary">
            <CardHeader>
              <CardTitle className="text-center">Dernière opération</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Code:</span>
                <span className="text-3xl font-black text-primary">{lastScannedTicket.ticketCode}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Véhicule:</span>
                <span className="font-semibold uppercase">{lastScannedTicket.vehicleType}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Montant:</span>
                <span className="font-semibold">{lastScannedTicket.amount} FCFA</span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Affichage du code */}
        <Card>
          <CardContent className="pt-8">
            <div className="bg-muted rounded-2xl p-8 text-center">
              <p className="text-sm text-muted-foreground mb-2">Code saisi</p>
              <div className="flex justify-center gap-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="w-20 h-24 rounded-xl border-4 border-primary bg-background flex items-center justify-center text-5xl font-black"
                  >
                    {code[i] || ""}
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Clavier numérique */}
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-3 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                <Button
                  key={num}
                  variant="outline"
                  size="lg"
                  className="h-20 text-4xl font-bold hover:bg-primary hover:text-primary-foreground transition-all"
                  onClick={() => handleNumberClick(num.toString())}
                >
                  {num}
                </Button>
              ))}
              <Button
                variant="outline"
                size="lg"
                className="h-20 text-xl font-bold hover:bg-destructive hover:text-destructive-foreground"
                onClick={handleClear}
              >
                <X className="w-8 h-8" />
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-20 text-4xl font-bold hover:bg-primary hover:text-primary-foreground transition-all"
                onClick={() => handleNumberClick("0")}
              >
                0
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-20 text-xl font-bold hover:bg-warning hover:text-warning-foreground"
                onClick={handleDelete}
              >
                <Delete className="w-8 h-8" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Bouton de validation */}
        <Button
          size="lg"
          className={`w-full h-16 text-xl font-bold ${
            activeTab === "entrees"
              ? "bg-green-600 hover:bg-green-700"
              : "bg-blue-600 hover:bg-blue-700"
          }`}
          onClick={handleValidate}
          disabled={code.length !== 3 || parkVehicle.isPending || returnVehicle.isPending}
        >
          <Check className="w-6 h-6 mr-2" />
          {activeTab === "entrees" ? "Prendre en garde" : "Rendre le véhicule"}
        </Button>
      </div>
    </div>
  );
}
