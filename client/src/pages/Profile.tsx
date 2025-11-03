import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, User, Mail, Calendar, LogOut, Ticket } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

export default function Profile() {
  const { user, isAuthenticated, loading } = useAuth();
  const logout = trpc.auth.logout.useMutation({
    onSuccess: () => {
      toast.success("Déconnexion réussie");
      window.location.href = "/";
    },
  });

  const { data: transactions } = trpc.transactions.myTransactions.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <CardTitle>Non connecté</CardTitle>
            <CardDescription>Vous devez être connecté pour voir votre profil</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/">
              <Button className="w-full">Retour à l'accueil</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const totalTransactions = transactions?.length || 0;
  const totalSpent = transactions?.reduce((sum, t) => sum + t.amount, 0) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold">Mon Profil</h1>
            <p className="text-muted-foreground">Gérez vos informations et consultez votre activité</p>
          </div>
        </div>

        {/* Informations utilisateur */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Informations personnelles
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Nom</p>
                  <p className="font-medium">{user.name || "Non renseigné"}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3 border-b">
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{user.email || "Non renseigné"}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3 border-b">
              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Membre depuis</p>
                  <p className="font-medium">
                    {new Date(user.createdAt).toLocaleDateString("fr-FR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <Ticket className="w-5 h-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Rôle</p>
                  <p className="font-medium capitalize">{user.role}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Statistiques */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Total des transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-black text-primary">{totalTransactions}</p>
              <p className="text-sm text-muted-foreground mt-1">Véhicules déposés</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Total dépensé</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-4xl font-black text-green-600">{totalSpent} FCFA</p>
              <p className="text-sm text-muted-foreground mt-1">Depuis votre inscription</p>
            </CardContent>
          </Card>
        </div>

        {/* Actions rapides */}
        <Card>
          <CardHeader>
            <CardTitle>Actions rapides</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/mes-tickets">
              <Button variant="outline" className="w-full justify-start" size="lg">
                <Ticket className="w-5 h-5 mr-3" />
                Mes tickets
              </Button>
            </Link>

            <Link href="/parkings">
              <Button variant="outline" className="w-full justify-start" size="lg">
                <User className="w-5 h-5 mr-3" />
                Trouver un parking
              </Button>
            </Link>

            {(user.role === "parqueur" || user.role === "admin") && (
              <Link href="/parqueur">
                <Button variant="outline" className="w-full justify-start" size="lg">
                  <User className="w-5 h-5 mr-3" />
                  Interface Parqueur
                </Button>
              </Link>
            )}

            {user.role === "admin" && (
              <Link href="/admin/qr">
                <Button variant="outline" className="w-full justify-start" size="lg">
                  <Ticket className="w-5 h-5 mr-3" />
                  QR Codes Parkings
                </Button>
              </Link>
            )}
          </CardContent>
        </Card>

        {/* Déconnexion */}
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <Button
              variant="destructive"
              className="w-full"
              size="lg"
              onClick={() => logout.mutate()}
              disabled={logout.isPending}
            >
              <LogOut className="w-5 h-5 mr-2" />
              Se déconnecter
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
