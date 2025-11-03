import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { 
  InsertUser, 
  users, 
  parkings, 
  tarifs, 
  transactions, 
  parkingAssignments,
  InsertParking,
  InsertTarif,
  InsertTransaction,
  InsertParkingAssignment
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "phoneNumber"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// Parkings
export async function getAllParkings() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(parkings).where(eq(parkings.isActive, true));
}

export async function getParkingById(id: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(parkings).where(eq(parkings.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createParking(parking: InsertParking) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(parkings).values(parking);
  return result;
}

// Tarifs
export async function getAllTarifs() {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(tarifs);
}

export async function getTarifByType(parkingType: string, vehicleType: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(tarifs)
    .where(and(
      eq(tarifs.parkingType, parkingType as any),
      eq(tarifs.vehicleType, vehicleType as any)
    ))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createTarif(tarif: InsertTarif) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(tarifs).values(tarif);
}

// Transactions
export async function createTransaction(transaction: InsertTransaction) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  const result = await db.insert(transactions).values(transaction);
  return result;
}

export async function getTransactionByQrCode(qrCode: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(transactions)
    .where(eq(transactions.qrCode, qrCode))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserTransactions(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(transactions)
    .where(eq(transactions.userId, userId))
    .orderBy(desc(transactions.createdAt));
}

export async function getTransactionByTicketCode(ticketCode: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(transactions)
    .where(eq(transactions.ticketCode, ticketCode))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function markAsParked(transactionId: number, agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(transactions)
    .set({
      parkedAt: new Date(),
      parkedBy: agentId,
      status: "parked"
    })
    .where(eq(transactions.id, transactionId));
}

export async function markAsReturned(transactionId: number, agentId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return await db.update(transactions)
    .set({
      returnedAt: new Date(),
      returnedBy: agentId,
      status: "returned"
    })
    .where(eq(transactions.id, transactionId));
}

// Parking Assignments
export async function getParqueurAssignments(userId: number) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(parkingAssignments)
    .where(and(
      eq(parkingAssignments.userId, userId),
      eq(parkingAssignments.isActive, true)
    ));
}

export async function createParkingAssignment(assignment: InsertParkingAssignment) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  return await db.insert(parkingAssignments).values(assignment);
}
