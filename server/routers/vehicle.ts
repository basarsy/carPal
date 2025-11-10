import { router, publicProcedure, protectedProcedure } from '../lib/trpc';
import { z } from 'zod';

export const vehicleRouter = router({
  // Get all makes
  getMakes: publicProcedure.query(async ({ ctx }) => {
    return await ctx.prisma.make.findMany({
      orderBy: { name: 'asc' },
    });
  }),

  // Get models by make ID
  getModels: publicProcedure
    .input(z.object({ makeId: z.string() }))
    .query(async ({ input, ctx }) => {
      return await ctx.prisma.model.findMany({
        where: { makeId: input.makeId },
        orderBy: { name: 'asc' },
      });
    }),

  // Get years by model ID
  getYears: publicProcedure
    .input(z.object({ modelId: z.string() }))
    .query(async ({ input, ctx }) => {
      return await ctx.prisma.year.findMany({
        where: { modelId: input.modelId },
        orderBy: { year: 'desc' },
      });
    }),

  // Get trims by year ID
  getTrims: publicProcedure
    .input(z.object({ yearId: z.string() }))
    .query(async ({ input, ctx }) => {
      return await ctx.prisma.trim.findMany({
        where: { yearId: input.yearId },
        include: {
          year: {
            include: {
              model: {
                include: {
                  make: true,
                },
              },
            },
          },
        },
      });
    }),

  // Get user's garage (all vehicles)
  getGarage: protectedProcedure.query(async ({ ctx }) => {
    return await ctx.prisma.userVehicle.findMany({
      where: { userId: ctx.user.id },
      include: {
        trim: {
          include: {
            year: {
              include: {
                model: {
                  include: {
                    make: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: [
        { isPrimary: 'desc' }, // Primary vehicle first
        { createdAt: 'desc' },
      ],
    });
  }),

  // Add vehicle to garage
  addToGarage: protectedProcedure
    .input(
      z.object({
        trimId: z.string(),
        nickname: z.string().optional(),
        mileage: z.number().optional(),
        isPrimary: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // If this should be primary, unset other primary vehicles
      if (input.isPrimary) {
        await ctx.prisma.userVehicle.updateMany({
          where: {
            userId: ctx.user.id,
            isPrimary: true,
          },
          data: {
            isPrimary: false,
          },
        });
      }

      return await ctx.prisma.userVehicle.create({
        data: {
          userId: ctx.user.id,
          trimId: input.trimId,
          nickname: input.nickname,
          mileage: input.mileage,
          isPrimary: input.isPrimary || false,
        },
        include: {
          trim: {
            include: {
              year: {
                include: {
                  model: {
                    include: {
                      make: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
    }),

  // Update vehicle
  updateVehicle: protectedProcedure
    .input(
      z.object({
        vehicleId: z.string(),
        nickname: z.string().optional(),
        mileage: z.number().optional(),
        isPrimary: z.boolean().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const { vehicleId, ...data } = input;

      // Verify ownership
      const vehicle = await ctx.prisma.userVehicle.findFirst({
        where: {
          id: vehicleId,
          userId: ctx.user.id,
        },
      });

      if (!vehicle) {
        throw new Error('Vehicle not found or you do not have permission');
      }

      // If setting as primary, unset others
      if (data.isPrimary) {
        await ctx.prisma.userVehicle.updateMany({
          where: {
            userId: ctx.user.id,
            isPrimary: true,
            id: { not: vehicleId },
          },
          data: {
            isPrimary: false,
          },
        });
      }

      return await ctx.prisma.userVehicle.update({
        where: { id: vehicleId },
        data,
        include: {
          trim: {
            include: {
              year: {
                include: {
                  model: {
                    include: {
                      make: true,
                    },
                  },
                },
              },
            },
          },
        },
      });
    }),

  // Delete vehicle
  deleteVehicle: protectedProcedure
    .input(z.object({ vehicleId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Verify ownership
      const vehicle = await ctx.prisma.userVehicle.findFirst({
        where: {
          id: input.vehicleId,
          userId: ctx.user.id,
        },
      });

      if (!vehicle) {
        throw new Error('Vehicle not found or you do not have permission');
      }

      await ctx.prisma.userVehicle.delete({
        where: { id: input.vehicleId },
      });

      return { success: true };
    }),

  // Set primary vehicle
  setPrimary: protectedProcedure
    .input(z.object({ vehicleId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      // Verify ownership
      const vehicle = await ctx.prisma.userVehicle.findFirst({
        where: {
          id: input.vehicleId,
          userId: ctx.user.id,
        },
      });

      if (!vehicle) {
        throw new Error('Vehicle not found or you do not have permission');
      }

      // Unset all primary vehicles
      await ctx.prisma.userVehicle.updateMany({
        where: {
          userId: ctx.user.id,
          isPrimary: true,
        },
        data: {
          isPrimary: false,
        },
      });

      // Set this as primary
      return await ctx.prisma.userVehicle.update({
        where: { id: input.vehicleId },
        data: { isPrimary: true },
      });
    }),
});

