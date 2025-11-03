/// <reference types="google.maps" />
import { useState, useCallback } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { ArrowLeft, MapPin, Plus, Navigation } from "lucide-react";
import { Link } from "wouter";
import { MapView } from "@/components/Map";

export default function ParkingsMap() {
  const { user, isAuthenticated } = useAuth();
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [selectedPosition, setSelectedPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newParking, setNewParking] = useState({
    name: "",
    address: "",
    type: "autre" as const,
    capacity: 0,
  });

  const { data: parkings, refetch } = trpc.parkings.list.useQuery();
  const addParking = trpc.parkings.create.useMutation({
    onSuccess: () => {
      toast.success("Parking ajouté avec succès");
      setShowAddForm(false);
      setSelectedPosition(null);
      setNewParking({ name: "", address: "", type: "autre", capacity: 0 });
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleMapReady = useCallback((googleMap: google.maps.Map) => {
    setMap(googleMap);

    // Centrer sur Ouagadougou
    googleMap.setCenter({ lat: 12.3714, lng: -1.5197 });
    googleMap.setZoom(13);

    // Ajouter les marqueurs des parkings existants
    if (parkings) {
      parkings.forEach((parking) => {
        if (parking.latitude && parking.longitude) {
          const marker = new google.maps.Marker({
            position: { lat: parseFloat(parking.latitude), lng: parseFloat(parking.longitude) },
            map: googleMap,
            title: parking.name,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: "#dc2626",
              fillOpacity: 1,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            },
          });

          const infoWindow = new google.maps.InfoWindow({
            content: `
              <div style="padding: 8px;">
                <h3 style="font-weight: bold; margin-bottom: 4px;">${parking.name}</h3>
                <p style="font-size: 12px; color: #666;">${parking.address}</p>
                <p style="font-size: 11px; margin-top: 4px;">
                  <strong>Type:</strong> ${parking.type}<br/>
                  <strong>Capacité:</strong> ${parking.capacity || "Non spécifiée"}
                </p>
              </div>
            `,
          });

          marker.addListener("click", () => {
            infoWindow.open(googleMap, marker);
          });
        }
      });
    }

    // Permettre à l'admin d'ajouter un parking en cliquant sur la carte
    if (user?.role === "admin") {
      googleMap.addListener("click", (e: google.maps.MapMouseEvent) => {
        if (e.latLng) {
          setSelectedPosition({
            lat: e.latLng.lat(),
            lng: e.latLng.lng(),
          });
          setShowAddForm(true);

          // Ajouter un marqueur temporaire
          new google.maps.Marker({
            position: e.latLng,
            map: googleMap,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: "#facc15",
              fillOpacity: 0.8,
              strokeColor: "#ffffff",
              strokeWeight: 2,
            },
          });
        }
      });
    }
  }, [parkings, user]);

  const handleAddParking = () => {
    if (!selectedPosition) {
      toast.error("Veuillez sélectionner une position sur la carte");
      return;
    }

    addParking.mutate({
      ...newParking,
      latitude: selectedPosition.lat.toString(),
      longitude: selectedPosition.lng.toString(),
    });
  };

  const handleLocateMe = () => {
    if (navigator.geolocation && map) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
          map.setCenter(pos);
          map.setZoom(15);
          toast.success("Position actuelle trouvée");
        },
        () => {
          toast.error("Impossible d'obtenir votre position");
        }
      );
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center gap-4">
          <Link href="/parkings">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="text-xl font-bold">Carte des Parkings</h1>
            <p className="text-xs text-muted-foreground">Trouvez le parking le plus proche</p>
          </div>
          <Button variant="outline" size="sm" onClick={handleLocateMe}>
            <Navigation className="w-4 h-4 mr-2" />
            Ma position
          </Button>
        </div>
      </header>

      <div className="flex-1 relative">
        <MapView
          onMapReady={handleMapReady}
          className="w-full h-full"
        />

        {showAddForm && user?.role === "admin" && (
          <Card className="absolute top-4 right-4 w-96 max-h-[calc(100vh-200px)] overflow-y-auto shadow-lg z-10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Ajouter un parking
              </CardTitle>
              <CardDescription>
                Position: {selectedPosition?.lat.toFixed(6)}, {selectedPosition?.lng.toFixed(6)}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="name">Nom du parking</Label>
                <Input
                  id="name"
                  value={newParking.name}
                  onChange={(e) => setNewParking({ ...newParking, name: e.target.value })}
                  placeholder="Ex: Parking Marché Central"
                />
              </div>

              <div>
                <Label htmlFor="address">Adresse</Label>
                <Input
                  id="address"
                  value={newParking.address}
                  onChange={(e) => setNewParking({ ...newParking, address: e.target.value })}
                  placeholder="Ex: Avenue Kwame Nkrumah"
                />
              </div>

              <div>
                <Label htmlFor="type">Type</Label>
                <Select
                  value={newParking.type}
                  onValueChange={(value: any) => setNewParking({ ...newParking, type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ecole">École</SelectItem>
                    <SelectItem value="hopital">Hôpital</SelectItem>
                    <SelectItem value="marche">Marché</SelectItem>
                    <SelectItem value="administration">Administration</SelectItem>
                    <SelectItem value="loisir">Loisir</SelectItem>
                    <SelectItem value="cimetiere">Cimetière</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="capacity">Capacité (optionnel)</Label>
                <Input
                  id="capacity"
                  type="number"
                  value={newParking.capacity || ""}
                  onChange={(e) => setNewParking({ ...newParking, capacity: parseInt(e.target.value) || 0 })}
                  placeholder="Nombre de places"
                />
              </div>

              <div className="flex gap-2">
                <Button
                  className="flex-1"
                  onClick={handleAddParking}
                  disabled={!newParking.name || !newParking.address || addParking.isPending}
                >
                  <MapPin className="w-4 h-4 mr-2" />
                  Ajouter
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowAddForm(false);
                    setSelectedPosition(null);
                  }}
                >
                  Annuler
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {!showAddForm && user?.role === "admin" && (
          <Card className="absolute bottom-4 left-1/2 -translate-x-1/2 shadow-lg">
            <CardContent className="py-3 px-4">
              <p className="text-sm text-muted-foreground flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Cliquez sur la carte pour ajouter un parking
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
