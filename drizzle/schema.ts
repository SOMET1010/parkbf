import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin", "parqueur"]).default("user").notNull(),
  phoneNumber: varchar("phoneNumber", { length: 20 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Table des parkings
 */
export const parkings = mysqlTable("parkings", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  address: text("address").notNull(),
  latitude: varchar("latitude", { length: 50 }).notNull(),
  longitude: varchar("longitude", { length: 50 }).notNull(),
  type: mysqlEnum("type", [
    "ecole",
    "hopital",
    "marche",
    "administration",
    "loisir",
    "cimetiere",
    "autre"
  ]).notNull(),
  capacity: int("capacity"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Parking = typeof parkings.$inferSelect;
export type InsertParking = typeof parkings.$inferInsert;

/**
 * Table des tarifs officiels
 */
export const tarifs = mysqlTable("tarifs", {
  id: int("id").autoincrement().primaryKey(),
  parkingType: mysqlEnum("parkingType", [
    "ecole",
    "hopital",
    "marche",
    "administration",
    "loisir",
    "cimetiere",
    "autre"
  ]).notNull(),
  vehicleType: mysqlEnum("vehicleType", ["velo", "moto", "voiture"]).notNull(),
  prixUnitaire: int("prixUnitaire").notNull(), // Prix en FCFA
  prixAbonnement: int("prixAbonnement"), // Prix abonnement mensuel en FCFA
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Tarif = typeof tarifs.$inferSelect;
export type InsertTarif = typeof tarifs.$inferInsert;

/**
 * Table des transactions de stationnement
 */
export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  parkingId: int("parkingId").notNull(),
  vehicleType: mysqlEnum("vehicleType", ["velo", "moto", "voiture"]).notNull(),
  amount: int("amount").notNull(), // Montant en FCFA
  paymentMethod: mysqlEnum("paymentMethod", ["orange_money", "moov_money", "especes"]).notNull(),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "completed", "failed"]).default("pending").notNull(),
  qrCode: varchar("qrCode", { length: 255 }).notNull().unique(),
  ticketNumber: varchar("ticketNumber", { length: 50 }).notNull(), // Numéro de ticket pour récupération
  vehiclePlate: varchar("vehiclePlate", { length: 50 }), // Plaque d'immatriculation
  vehicleDescription: text("vehicleDescription"), // Description du véhicule
  depositedAt: timestamp("depositedAt").defaultNow().notNull(), // Heure de dépôt
  retrievedAt: timestamp("retrievedAt"), // Heure de récupération
  validatedAt: timestamp("validatedAt"),
  validatedBy: int("validatedBy"), // ID du parqueur qui a validé
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

/**
 * Table des parqueurs assignés aux parkings
 */
export const parkingAssignments = mysqlTable("parkingAssignments", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(), // Référence au parqueur
  parkingId: int("parkingId").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ParkingAssignment = typeof parkingAssignments.$inferSelect;
export type InsertParkingAssignment = typeof parkingAssignments.$inferInsert;
