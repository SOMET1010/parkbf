import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { MapPin, Car, ArrowLeft, Map } from "lucide-react";
import { Link, useLocation } from "wouter";
import { getLoginUrl } from "@/const";

export default function Parkings() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, setLocation] = useLocation();
  
  const { data: parkings, isLoading } = trpc.parkings.list.useQuery();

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
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Connexion requise</CardTitle>
            <CardDescription>
              Vous devez être connecté pour accéder aux parkings.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <a href={getLoginUrl()}>
              <Button className="w-full">Se connecter</Button>
            </a>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getParkingTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      ecole: "École/Université",
      hopital: "Hôpital",
      marche: "Marché",
      administration: "Administration",
      loisir: "Loisir/Événement",
      cimetiere: "Cimetière",
      autre: "Autre"
    };
    return labels[type] || type;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-xl font-bold">Parkings disponibles</h1>
          </div>
          <Link href="/parkings/map">
            <Button variant="outline" size="sm">
              <Map className="w-4 h-4 mr-2" />
              Carte
            </Button>
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="container py-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Chargement des parkings...</p>
          </div>
        ) : parkings && parkings.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {parkings.map((parking) => (
              <Card key={parking.id} className="hover:shadow-lg transition-all hover:scale-105">
                <CardHeader>
                  <div className="flex flex-col items-center text-center space-y-3">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                      <MapPin className="w-10 h-10 text-white" />
                    </div>
                    <CardTitle className="text-xl">{parking.name}</CardTitle>
                    <CardDescription className="text-base">
                      {getParkingTypeLabel(parking.type)}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center text-sm text-muted-foreground">
                    {parking.address}
                  </div>
                  <Link href={`/parking/${parking.id}`}>
                    <Button className="w-full text-lg py-6" size="lg">
                      <Car className="w-6 h-6 mr-2" />
                      Déposer un véhicule
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <MapPin className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucun parking disponible</h3>
              <p className="text-muted-foreground">
                Les parkings seront bientôt disponibles dans votre zone.
              </p>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
