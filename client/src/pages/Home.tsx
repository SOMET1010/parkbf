import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { APP_LOGO, APP_TITLE, getLoginUrl } from "@/const";
import { Car, MapPin, Smartphone, Shield, Clock, CreditCard } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-600 via-yellow-400 to-green-600 flex items-center justify-center">
            <Car className="w-6 h-6 text-white" />
          </div>
            <h1 className="text-xl font-bold text-foreground">ParkBF</h1>
          </div>
          <nav className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Link href="/parkings">
                  <Button variant="ghost">Parkings</Button>
                </Link>
                <Link href="/mes-tickets">
                  <Button variant="ghost">Mes Tickets</Button>
                </Link>
                <Link href="/profil">
                  <Button variant="default">Mon Profil</Button>
                </Link>
              </>
            ) : (
              <a href={getLoginUrl()}>
                <Button variant="default">Se connecter</Button>
              </a>
            )}
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-b from-primary/5 to-background">
        <div className="container">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-4xl md:text-5xl font-bold text-foreground">
              Gardiennage de Véhicules Digital au Burkina Faso
            </h2>
            <p className="text-xl text-muted-foreground">
              Déposez votre véhicule, payez par mobile money et recevez un numéro simple à 3 chiffres. C'est tout !
            </p>
            <div className="flex gap-4 justify-center pt-4 flex-wrap">
              {isAuthenticated ? (
                <>
                  <Link href="/parkings">
                    <Button size="lg" className="text-lg px-8">
                      Trouver un parking
                    </Button>
                  </Link>
                  {(user?.role === 'parqueur' || user?.role === 'admin') && (
                    <Link href="/parqueur">
                      <Button size="lg" variant="outline" className="text-lg px-8 border-2">
                        Interface Parqueur
                      </Button>
                    </Link>
                  )}
                  {user?.role === 'admin' && (
                    <Link href="/admin/qr">
                      <Button size="lg" variant="secondary" className="text-lg px-8">
                        QR Codes Parkings
                      </Button>
                    </Link>
                  )}
                </>
              ) : (
                <a href={getLoginUrl()}>
                  <Button size="lg" className="text-lg px-8">
                    Commencer maintenant
                  </Button>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="container">
          <h3 className="text-3xl font-bold text-center mb-12">Pourquoi choisir ParkBF ?</h3>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Smartphone className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Numéro Simple</CardTitle>
                <CardDescription>
                  Un numéro à 3 chiffres facile à retenir. Dites-le au parqueur pour récupérer votre véhicule.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <CreditCard className="w-6 h-6 text-accent" />
                </div>
                <CardTitle>Paiement Mobile</CardTitle>
                <CardDescription>
                  Payez facilement avec Orange Money ou Moov Money. Réduisez les paiements en espèces.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Shield className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Tarifs Officiels</CardTitle>
                <CardDescription>
                  Respect strict des tarifs fixés par la mairie de Ouagadougou pour le gardiennage. Transparence garantie.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <MapPin className="w-6 h-6 text-accent" />
                </div>
                <CardTitle>Localisation</CardTitle>
                <CardDescription>
                  Trouvez facilement les parkings à proximité avec notre carte interactive.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Clock className="w-6 h-6 text-primary" />
                </div>
                <CardTitle>Ultra Rapide</CardTitle>
                <CardDescription>
                  2 clics pour déposer, 3 chiffres pour récupérer. Simple et rapide pour tout le monde.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="w-12 h-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
                  <Car className="w-6 h-6 text-accent" />
                </div>
                <CardTitle>Multi-véhicules</CardTitle>
                <CardDescription>
                  Déposez vos vélos, motos et voitures en toute sécurité depuis une seule application.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 bg-muted/30">
        <div className="container">
          <h3 className="text-3xl font-bold text-center mb-12">Comment ça marche ?</h3>
          <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-8">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-600 to-red-700 text-white flex items-center justify-center text-2xl font-bold mx-auto shadow-lg">
                1
              </div>
              <h4 className="text-xl font-semibold">Choisissez un parking</h4>
              <p className="text-muted-foreground">
                Sélectionnez le parking où vous souhaitez déposer votre véhicule en toute sécurité.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-500 text-gray-900 flex items-center justify-center text-2xl font-bold mx-auto shadow-lg">
                2
              </div>
              <h4 className="text-xl font-semibold">Payez en 2 clics</h4>
              <p className="text-muted-foreground">
                Choisissez le type de véhicule, payez avec Orange Money ou Moov Money.
              </p>
            </div>

            <div className="text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-600 to-green-700 text-white flex items-center justify-center text-2xl font-bold mx-auto shadow-lg">
                3
              </div>
              <h4 className="text-xl font-semibold">Dites 3 chiffres</h4>
              <p className="text-muted-foreground">
                Dites votre numéro au parqueur. Pas besoin de lire ou écrire, juste 3 chiffres.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container">
          <Card className="bg-primary text-primary-foreground">
            <CardContent className="p-12 text-center space-y-6">
              <h3 className="text-3xl font-bold">Prêt à commencer ?</h3>
              <p className="text-lg opacity-90 max-w-2xl mx-auto">
                Rejoignez des milliers d'automobilistes et motards qui utilisent déjà ParkBF pour un gardiennage sécurisé de leurs véhicules.
              </p>
              {isAuthenticated ? (
                <Link href="/parkings">
                  <Button size="lg" variant="secondary" className="text-lg px-8">
                    Trouver un parking maintenant
                  </Button>
                </Link>
              ) : (
                <a href={getLoginUrl()}>
                  <Button size="lg" variant="secondary" className="text-lg px-8">
                    Créer un compte gratuit
                  </Button>
                </a>
              )}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 mt-auto">
        <div className="container text-center text-muted-foreground">
          <p>&copy; 2025 ParkBF - Stationnement Digital Burkina Faso. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}
