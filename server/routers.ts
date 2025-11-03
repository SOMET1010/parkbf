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
        paymentMethod: z.enum(["orange_money", "moov_money", "especes"]),
        durationHours: z.number().default(24),
        vehiclePlate: z.string().optional(),
        vehicleDescription: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        // Générer un QR code unique
        const qrCode = `PKG-${Date.now()}-${Math.random().toString(36).substring(7).toUpperCase()}`;
        
        // Générer un numéro de ticket unique (4 chiffres)
        const ticketNumber = Math.floor(1000 + Math.random() * 9000).toString();
        
        // Calculer la date d'expiration
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + input.durationHours);
        
        const transaction = {
          userId: ctx.user.id,
          parkingId: input.parkingId,
          vehicleType: input.vehicleType,
          amount: input.amount,
          paymentMethod: input.paymentMethod,
          paymentStatus: "completed" as const,
          qrCode,
          ticketNumber,
          vehiclePlate: input.vehiclePlate,
          vehicleDescription: input.vehicleDescription,
          expiresAt,
        };
        
        await db.createTransaction(transaction);
        
        return {
          success: true,
          qrCode,
          ticketNumber,
          expiresAt,
        };
      }),
    
    myTransactions: protectedProcedure.query(async ({ ctx }) => {
      return await db.getUserTransactions(ctx.user.id);
    }),
    
    validate: parqueurProcedure
      .input(z.object({ qrCode: z.string() }))
      .mutation(async ({ input, ctx }) => {
        const transaction = await db.getTransactionByQrCode(input.qrCode);
        
        if (!transaction) {
          throw new TRPCError({ 
            code: 'NOT_FOUND', 
            message: 'Transaction non trouvée' 
          });
        }
        
        if (transaction.validatedAt) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Ce ticket a déjà été validé' 
          });
        }
        
        if (new Date() > transaction.expiresAt) {
          throw new TRPCError({ 
            code: 'BAD_REQUEST', 
            message: 'Ce ticket a expiré' 
          });
        }
        
        await db.validateTransaction(input.qrCode, ctx.user.id);
        
        return {
          success: true,
          transaction,
        };
      }),
  }),

  parqueurs: router({
    myAssignments: parqueurProcedure.query(async ({ ctx }) => {
      return await db.getParqueurAssignments(ctx.user.id);
    }),
    
    assignToParking: adminProcedure
      .input(z.object({
        userId: z.number(),
        parkingId: z.number(),
      }))
      .mutation(async ({ input }) => {
        return await db.createParkingAssignment({
          userId: input.userId,
          parkingId: input.parkingId,
        });
      }),
  }),
});

export type AppRouter = typeof appRouter;
