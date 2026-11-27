import { z } from "zod";

export const CategorySchema = z.enum([
  "soft",
  "funny",
  "couples",
  "hot",
  "hard",
  "extreme",
  "adult",
]);

export const PromptTypeSchema = z.enum(["truth", "dare"]);

export const GenerateRequestSchema = z.object({
  categories: z.array(CategorySchema).min(1).max(7),
  count: z.number().int().min(2).max(20).default(10),
  playerNames: z.array(z.string().trim().min(1).max(20)).max(15).default([]),
  avoid: z.array(z.string().trim().max(240)).max(40).default([]),
});

export type GenerateRequestInput = z.infer<typeof GenerateRequestSchema>;

export const PromptItemSchema = z.object({
  type: PromptTypeSchema,
  category: CategorySchema,
  text: z
    .string()
    .trim()
    .min(8, "Prompt text too short")
    .max(220, "Prompt text too long"),
});

export type ValidatedPromptItem = z.infer<typeof PromptItemSchema>;

export const GenerateResponseSchema = z.object({
  items: z.array(PromptItemSchema),
});

export type GenerateResponsePayload = z.infer<typeof GenerateResponseSchema>;
