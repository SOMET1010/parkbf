import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";

// Procédure pour les parqueurs uniquement
const parqueurProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'parqueur' && ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Accès réservé aux parqueurs' });
  }
  return next({ ctx });
});

// Procédure pour les admins uniquement
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== 'admin') {
    throw new TRPCError({ code: 'FORBIDDEN', message: 'Accès réservé aux administrateurs' });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  parkings: router({
    list: publicProcedure.query(async () => {
      return await db.getAllParkings();
    }),
    
    getById: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return await db.getParkingById(input.id);
      }),
    
    create: adminProcedure
      .input(z.object({
        name: z.string(),
        address: z.string(),
        latitude: z.string(),
        longitude: z.string(),
        type: z.enum(["ecole", "hopital", "marche", "administration", "loisir", "cimetiere", "autre"]),
        capacity: z.number().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createParking(input);
      }),
  }),

  tarifs: router({
    list: publicProcedure.query(async () => {
      return await db.getAllTarifs();
    }),
    
    getByType: publicProcedure
      .input(z.object({
        parkingType: z.string(),
        vehicleType: z.string(),
      }))
      .query(async ({ input }) => {
        return await db.getTarifByType(input.parkingType, input.vehicleType);
      }),
    
    create: adminProcedure
      .input(z.object({
        parkingType: z.enum(["ecole", "hopital", "marche", "administration", "loisir", "cimetiere", "autre"]),
        vehicleType: z.enum(["velo", "moto", "voiture"]),
        prixUnitaire: z.number(),
        prixAbonnement: z.number().optional(),
        description: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return await db.createTarif(input);
      }),
  }),

  transactions: router({
    create: protectedProcedure
      .input(z.object({
        parkingId: z.number(),
        vehicleType: z.enum(["velo", "moto", "voiture"]),
        amount: z.number(),
        paymentMethod: z.enum(["orange_money", "moov_money", "cash"]),
        durationHours: z.number().default(24),
        phoneNumber: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Générer un QR code unique
        const qrCode = `PKG-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
        
        // Générer un code de ticket unique (3 chiffres)
        const ticketCode = Math.floor(100 + Math.random() * 900).toString();
        
        // Calculer la date d'expiration
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + input.durationHours);
        
        const transaction = {
          userId: ctx.user.id,
          parkingId: input.parkingId,
          vehicleType: input.vehicleType,
          amount: input.amount,
          paymentMethod: input.paymentMethod,
          paymentChannel: "app" as const,
          status: "paid" as const,
          phoneNumber: input.phoneNumber,
          qrCode,
          ticketCode,
          paidAt: new Date(),
          expiresAt,
        };
        
        await db.createTransaction(transaction);
        
        return {
          success: true,
          qrCode,
          ticketCode,
          expiresAt,
        };
      }),
    
    myTransactions: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserTransactions(ctx.user.id);
    }),
    
    // Nouvelle procédure pour le parqueur : prendre en garde un véhicule
    parkVehicle: parqueurProcedure
      .input(z.object({ ticketCode: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const transaction = await db.getTransactionByTicketCode(input.ticketCode);
        
        if (!transaction) {
          throw new TRPCError({ 
            code: 'NOT_FOUND', 
            message: 'Ticket non trouvé' 
          });
        }
        
        if (transaction.parkedAt) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Ce véhicule est déjà en garde' 
          });
        }
        
        if (transaction.status !== 'paid') {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Ce ticket n\'est pas payé' 
          });
        }
        
        await db.markAsParked(transaction.id, ctx.user.id);
        
        return {
          success: true,
          transaction,
        };
      }),
    
    // Nouvelle procédure pour le parqueur : rendre un véhicule
    returnVehicle: parqueurProcedure
      .input(z.object({ ticketCode: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const transaction = await db.getTransactionByTicketCode(input.ticketCode);
        
        if (!transaction) {
          throw new TRPCError({ 
            code: 'NOT_FOUND', 
            message: 'Ticket non trouvé' 
          });
        }
        
        if (!transaction.parkedAt) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Ce véhicule n\'est pas en garde' 
          });
        }
        
        if (transaction.returnedAt) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Ce véhicule a déjà été rendu' 
          });
        }
        
        await db.markAsReturned(transaction.id, ctx.user.id);
        
        return {
          success: true,
          transaction,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
