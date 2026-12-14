import { z } from "zod";

const text = (max: number) => z.string().trim().max(max);
const optional = (max: number) => z.string().trim().max(max).optional().nullable().transform((v) => (v ? v : null));

export const contactSchema = z.object({
  name: text(100).min(2, "Please enter your name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  phone: optional(40),
  subject: optional(150),
  message: text(5000).min(10, "Please write at least a few words"),
  website: z.string().max(200).optional(), // honeypot
  turnstileToken: z.string().max(4096).optional(),
});

export const quotationSchema = z.object({
  packageSlug: z.string().trim().min(1).max(80),
  features: z.record(z.string().max(80), z.number().int().min(0).max(100)).default({}),
  maintenanceSlug: z.string().trim().max(80).optional().nullable().transform((v) => v || null),
  customRequirements: optional(5000),
  projectName: optional(150),
  businessType: optional(120),
  projectDescription: optional(3000),
  timeline: optional(40),
  existingWebsite: optional(300),
  referenceWebsites: optional(1000),
  budgetRange: optional(80),
  name: text(100).min(2, "Please enter your name"),
  email: z.string().trim().toLowerCase().email("Enter a valid email").max(200),
  phone: text(40).min(6, "Enter a phone or WhatsApp number").regex(/^[+\d][\d\s\-()+]{5,}$/, "Enter a valid phone number"),
  company: optional(150),
  website: z.string().max(200).optional(), // honeypot
  turnstileToken: z.string().max(4096).optional(),
});
export type QuotationInput = z.infer<typeof quotationSchema>;
export type ContactInput = z.infer<typeof contactSchema>;
