import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, QrCode, CheckCircle2, Clock, XCircle, Car } from "lucide-react";
import { Link } from "wouter";
import { getLoginUrl } from "@/const";

export default function MesTickets() {
  const { user, isAuthenticated, loading } = useAuth();
  
  const { data: transactions, isLoading } = trpc.transactions.myTransactions.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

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
              Vous devez être connecté pour voir vos tickets.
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

  const getStatusBadge = (transaction: any) => {
    const now = new Date();
    const expiresAt = new Date(transaction.expiresAt);
    
    if (transaction.validatedAt) {
      return (
        <Badge variant="default" className="bg-accent">
          <CheckCircle2 className="w-3 h-3 mr-1" />
          Validé
        </Badge>
      );
    }
    
    if (now > expiresAt) {
      return (
        <Badge variant="destructive">
          <XCircle className="w-3 h-3 mr-1" />
          Expiré
        </Badge>
      );
    }
    
    return (
      <Badge variant="secondary">
        <Clock className="w-3 h-3 mr-1" />
        Actif
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-bold">Mes tickets</h1>
        </div>
      </header>

      <main className="container py-8">
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Chargement de vos tickets...</p>
          </div>
        ) : transactions && transactions.length > 0 ? (
          <div className="max-w-3xl mx-auto space-y-4">
            {transactions.map((transaction) => (
              <Card key={transaction.id} className="overflow-hidden">
                <div className="bg-gradient-to-r from-red-600 via-yellow-400 to-green-600 h-2"></div>
                <CardHeader>
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <QrCode className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-2xl font-black">
                          N° {transaction.ticketCode}
                        </CardTitle>
                        <CardDescription className="text-xs">
                          {new Date(transaction.createdAt).toLocaleString('fr-FR')}
                        </CardDescription>
                      </div>
                    </div>
                    {getStatusBadge(transaction)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
                      <Car className="w-8 h-8 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Véhicule</p>
                        <p className="font-bold capitalize">{transaction.vehicleType}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
                      <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center text-white font-bold text-xs">
                        F
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Montant</p>
                        <p className="font-bold">{transaction.amount} FCFA</p>
                      </div>
                    </div>
                  </div>

                  {transaction.parkedAt && (
                    <div className="pt-2 border-t">
                      <span className="text-sm text-muted-foreground">Pris en garde le:</span>
                      <p className="text-sm font-medium">
                        {new Date(transaction.parkedAt).toLocaleString('fr-FR')}
                      </p>
                    </div>
                  )}
                  {transaction.returnedAt && (
                    <div className="pt-2 border-t">
                      <span className="text-sm text-muted-foreground">Rendu le:</span>
                      <p className="text-sm font-medium">
                        {new Date(transaction.returnedAt).toLocaleString('fr-FR')}
                      </p>
                    </div>
                  )}

                  <div className="pt-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <QrCode className="w-4 h-4" />
                      <code className="text-xs">{transaction.qrCode}</code>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="max-w-md mx-auto">
            <CardContent className="py-12 text-center">
              <QrCode className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Aucun ticket</h3>
              <p className="text-muted-foreground mb-6">
                Vous n'avez pas encore de tickets de stationnement.
              </p>
              <Link href="/parkings">
                <Button>Trouver un parking</Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
