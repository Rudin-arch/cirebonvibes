import { z } from "zod";

const clock = z.string().regex(/^(?:[01]\d|2[0-3]):[0-5]\d$/);
const text = z.string().trim().min(1);
export const referenceCandidate = z.strictObject({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  name: text,
  region: z.enum(["Kota Cirebon", "Kabupaten Cirebon"]),
  district: text.nullable(),
  category: text,
  address: text.nullable(),
  priceMin: z.number().int().nonnegative().nullable(),
  priceMax: z.number().int().nonnegative().nullable(),
  currency: z.literal("IDR"),
  hours: z.record(z.string().regex(/^[0-6]$/), z.array(z.tuple([clock, clock]))),
  vibes: z.array(text),
  facilities: z.array(text),
  coordinates: z.tuple([z.number(), z.number()]).nullable(),
  photo: z.string().nullable(),
  specialty: text,
  notes: z.string(),
  sources: z.array(z.strictObject({
    title: text,
    publisher: text,
    url: z.url({ protocol: /^https$/ }),
    supports: z.array(text),
    retrievedAt: z.iso.date(),
  })).min(1),
  lastVerifiedAt: z.null(),
  researchedAt: z.literal("2026-12-13"),
  status: z.literal("perlu-verifikasi"),
});
export type ReferenceCandidate = z.infer<typeof referenceCandidate>;
