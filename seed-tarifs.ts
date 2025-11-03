import { drizzle } from "drizzle-orm/mysql2";
import { tarifs } from "./drizzle/schema";

const db = drizzle(process.env.DATABASE_URL!);

const tarifsOfficiels = [
  // Écoles, universités, formations, pharmacies
  { parkingType: "ecole" as const, vehicleType: "velo" as const, prixUnitaire: 25, prixAbonnement: 500, description: "Écoles, universités, formations, pharmacies" },
  { parkingType: "ecole" as const, vehicleType: "moto" as const, prixUnitaire: 50, prixAbonnement: 1000, description: "Écoles, universités, formations, pharmacies" },
  { parkingType: "ecole" as const, vehicleType: "voiture" as const, prixUnitaire: 100, prixAbonnement: null, description: "Écoles, universités, formations, pharmacies" },
  
  // Cimetières et morgues
  { parkingType: "cimetiere" as const, vehicleType: "velo" as const, prixUnitaire: 25, prixAbonnement: null, description: "Cimetières et morgues" },
  { parkingType: "cimetiere" as const, vehicleType: "moto" as const, prixUnitaire: 50, prixAbonnement: null, description: "Cimetières et morgues" },
  { parkingType: "cimetiere" as const, vehicleType: "voiture" as const, prixUnitaire: 100, prixAbonnement: null, description: "Cimetières et morgues" },
  
  // Administrations, yaars, marchés
  { parkingType: "administration" as const, vehicleType: "velo" as const, prixUnitaire: 50, prixAbonnement: 500, description: "Administrations, yaars, marchés" },
  { parkingType: "administration" as const, vehicleType: "moto" as const, prixUnitaire: 100, prixAbonnement: 1500, description: "Administrations, yaars, marchés" },
  { parkingType: "administration" as const, vehicleType: "voiture" as const, prixUnitaire: 200, prixAbonnement: null, description: "Administrations, yaars, marchés" },
  
  // Marchés
  { parkingType: "marche" as const, vehicleType: "velo" as const, prixUnitaire: 50, prixAbonnement: 500, description: "Marchés" },
  { parkingType: "marche" as const, vehicleType: "moto" as const, prixUnitaire: 100, prixAbonnement: 1500, description: "Marchés" },
  { parkingType: "marche" as const, vehicleType: "voiture" as const, prixUnitaire: 200, prixAbonnement: null, description: "Marchés" },
  
  // Loisirs, concerts, spectacles
  { parkingType: "loisir" as const, vehicleType: "velo" as const, prixUnitaire: 100, prixAbonnement: null, description: "Loisirs, concerts, spectacles" },
  { parkingType: "loisir" as const, vehicleType: "moto" as const, prixUnitaire: 200, prixAbonnement: null, description: "Loisirs, concerts, spectacles" },
  { parkingType: "loisir" as const, vehicleType: "voiture" as const, prixUnitaire: 500, prixAbonnement: null, description: "Loisirs, concerts, spectacles" },
  
  // Hôpitaux
  { parkingType: "hopital" as const, vehicleType: "velo" as const, prixUnitaire: 25, prixAbonnement: 500, description: "Formations sanitaires (jour)" },
  { parkingType: "hopital" as const, vehicleType: "moto" as const, prixUnitaire: 50, prixAbonnement: 1000, description: "Formations sanitaires (jour)" },
  { parkingType: "hopital" as const, vehicleType: "voiture" as const, prixUnitaire: 100, prixAbonnement: null, description: "Formations sanitaires (jour)" },
];

async function seedTarifs() {
  console.log("🌱 Initialisation des tarifs officiels...");
  
  try {
    for (const tarif of tarifsOfficiels) {
      await db.insert(tarifs).values(tarif);
    }
    console.log("✅ Tarifs initialisés avec succès!");
  } catch (error) {
    console.error("❌ Erreur lors de l'initialisation des tarifs:", error);
  }
  
  process.exit(0);
}

seedTarifs();
