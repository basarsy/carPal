import { router, publicProcedure } from '../lib/trpc';
import { z } from 'zod';
import { Difficulty } from '@prisma/client';

export const taskRouter = router({
  // Get all tasks with optional filters
  getAll: publicProcedure
    .input(
      z
        .object({
          category: z.string().optional(),
          difficulty: z.nativeEnum(Difficulty).optional(),
          search: z.string().optional(),
        })
        .optional()
    )
    .query(async ({ input, ctx }) => {
      const where: any = {};

      if (input?.category) {
        where.category = {
          slug: input.category,
        };
      }

      if (input?.difficulty) {
        where.difficulty = input.difficulty;
      }

      if (input?.search) {
        where.OR = [
          { title: { contains: input.search, mode: 'insensitive' } },
          { description: { contains: input.search, mode: 'insensitive' } },
        ];
      }

      return await ctx.prisma.task.findMany({
        where,
        include: {
          category: true,
          _count: {
            select: {
              parts: true,
              tools: true,
              steps: true,
            },
          },
        },
        orderBy: {
          title: 'asc',
        },
      });
    }),

  // Get task by slug
  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input, ctx }) => {
      return await ctx.prisma.task.findUnique({
        where: { slug: input.slug },
        include: {
          category: true,
          steps: {
            orderBy: { stepNumber: 'asc' },
          },
          parts: {
            include: {
              part: {
                include: {
                  brands: true,
                },
              },
            },
          },
          tools: {
            include: {
              tool: true,
            },
          },
          videos: {
            include: {
              video: true,
            },
            orderBy: [
              { isPrimary: 'desc' },
              { relevance: 'desc' },
            ],
          },
        },
      });
    }),

  // Get task categories
  getCategories: publicProcedure.query(async ({ ctx }) => {
    return await ctx.prisma.taskCategory.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: {
            tasks: true,
          },
        },
      },
    });
  }),

  // Search tasks
  search: publicProcedure
    .input(z.object({ query: z.string() }))
    .query(async ({ input, ctx }) => {
      return await ctx.prisma.task.findMany({
        where: {
          OR: [
            { title: { contains: input.query, mode: 'insensitive' } },
            { description: { contains: input.query, mode: 'insensitive' } },
            { overview: { contains: input.query, mode: 'insensitive' } },
          ],
        },
        include: {
          category: true,
          _count: {
            select: {
              parts: true,
              tools: true,
            },
          },
        },
        take: 20,
      });
    }),

  // Get tasks compatible with a specific vehicle
  getByVehicle: publicProcedure
    .input(z.object({ trimId: z.string() }))
    .query(async ({ input, ctx }) => {
      // Get all parts compatible with this trim
      const compatibleParts = await ctx.prisma.partCompatibility.findMany({
        where: { trimId: input.trimId },
        select: { partId: true },
      });

      const partIds = compatibleParts.map((p) => p.partId);

      // Get tasks that use these parts
      return await ctx.prisma.task.findMany({
        where: {
          parts: {
            some: {
              partId: { in: partIds },
            },
          },
        },
        include: {
          category: true,
          _count: {
            select: {
              parts: true,
              tools: true,
            },
          },
        },
      });
    }),
});

