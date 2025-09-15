// src/lib/validators/buyer.ts
import { z } from "zod";

/**
 * Keep these values aligned with Prisma enum names in schema.prisma
 * BHK uses ONE/TWO/THREE/... internally; UI can render friendly labels.
 */
export const CityEnum = z.enum(["Chandigarh","Mohali","Zirakpur","Panchkula","Other"]);
export const PropertyTypeEnum = z.enum(["Apartment","Villa","Plot","Office","Retail"]);
export const BHKEnum = z.enum(["ONE","TWO","THREE","FOUR","STUDIO"]);
export const PurposeEnum = z.enum(["Buy","Rent"]);
export const TimelineEnum = z.enum(["ZERO_3M","THREE_6M","OVER_6M","Exploring"]);
export const SourceEnum = z.enum(["Website","Referral","Walk_in","Call","Other"]);
export const StatusEnum = z.enum(["New","Qualified","Contacted","Visited","Negotiation","Converted","Dropped"]);

export const buyerBase = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(80),
  email: z.string().email().optional().or(z.literal("")).transform(v => (v === "" ? undefined : v)),
  phone: z.string().regex(/^[0-9]{10,15}$/, "Phone must be 10-15 digits"),
  city: CityEnum,
  propertyType: PropertyTypeEnum,
  bhk: BHKEnum.optional(),
  purpose: PurposeEnum,
  budgetMin: z.coerce.number().int().nonnegative().optional().nullable(),
  budgetMax: z.coerce.number().int().nonnegative().optional().nullable(),
  timeline: TimelineEnum,
  source: SourceEnum,
  notes: z.string().max(1000).optional().nullable(),
  tags: z.array(z.string()).optional(),
  status: StatusEnum.optional()
}).superRefine((data, ctx) => {
  if (["Apartment","Villa"].includes(data.propertyType) && !data.bhk) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["bhk"], message: "BHK is required for Apartment or Villa" });
  }
  const min = data.budgetMin;
  const max = data.budgetMax;
  if (typeof min === "number" && typeof max === "number" && max < min) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["budgetMax"], message: "budgetMax must be >= budgetMin" });
  }
});

export const createBuyerSchema = buyerBase;
export type CreateBuyer = z.infer<typeof createBuyerSchema>;