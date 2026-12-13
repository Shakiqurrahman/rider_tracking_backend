import { z } from "zod";

const createRidingAccountSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),

  accountEmail: z.string().trim().email("Invalid account email"),

  accountPassword: z.string().min(6, "Password must be at least 6 characters"),

  deputyEmail: z.string().trim().email("Invalid deputy email"),

  deputyPassword: z
    .string()
    .min(6, "Deputy password must be at least 6 characters"),

  documentNumber: z.string().trim().min(1, "Document number is required"),

  telephone: z.string().trim().optional().nullable(),

  notes: z.string().trim().optional().nullable(),

  status: z.enum(["ACTIVE", "INACTIVE"]).optional(),

  riderId: z.string().optional().nullable(),
});

const updateRidingAccountSchema = createRidingAccountSchema.partial();

export const ridingAccountValidation = {
  createRidingAccountSchema,
  updateRidingAccountSchema
};

export type CreateRidingAccountInput = z.infer<
  typeof createRidingAccountSchema
>;
export type UpdateRidingAccountInput = z.infer<
  typeof updateRidingAccountSchema
>;
