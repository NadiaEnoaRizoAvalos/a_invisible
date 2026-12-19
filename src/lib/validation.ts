import { z } from "zod";
import { avatarKeys } from "./avatars";

const text = (max: number) =>
  z.string().trim().min(1, "Completá este campo.").max(max);
const money = z
  .union([z.number().finite().min(0).max(9999999999), z.null()])
  .optional();
export const profileInput = z.object({
  name: text(60),
  avatarKey: z.enum(avatarKeys),
});
export const groupInput = z.object({
  title: text(100),
  eventDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(
      (v) =>
        !Number.isNaN(Date.parse(v)) &&
        new Date(v).toISOString().slice(0, 10) === v,
      "La fecha no es válida.",
    )
    .nullable()
    .optional(),
  budget: money,
  currency: z
    .enum(["ARS", "USD", "EUR", "UYU", "CLP", "BRL", "MXN"])
    .default("ARS"),
  rules: z.string().trim().max(2000).default(""),
});
export const createInput = groupInput.extend(profileInput.shape);
export const recoveryInput = z.object({
  recoveryCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{43}$/, "Revisá tu código privado."),
});
export const safeUrl = z
  .string()
  .trim()
  .max(2048)
  .refine((value) => {
    try {
      const url = new URL(value);
      return (
        ["http:", "https:"].includes(url.protocol) &&
        !!url.hostname &&
        !url.username &&
        !url.password
      );
    } catch {
      return false;
    }
  }, "Usá un enlace completo que empiece con https:// o http://.");
export const wishInput = z.object({
  title: text(140),
  url: safeUrl.nullable().optional(),
  notes: z.string().trim().max(1000).default(""),
  approximatePrice: money,
  currency: groupInput.shape.currency,
  priority: z.number().int().min(0).max(2).default(0),
});
