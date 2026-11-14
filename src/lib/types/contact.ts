import { z } from 'zod';

export const CONTACT_LIMITS = {
  fullName: 100,
  email: 254,
  subject: 120,
  message: 1000,
} as const;

export const ContactFormSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(1, 'Le nom est requis')
    .max(CONTACT_LIMITS.fullName),
  email: z.string().trim().email('Email invalide').max(CONTACT_LIMITS.email),
  subject: z
    .string()
    .trim()
    .min(1, 'Le sujet est requis')
    .max(CONTACT_LIMITS.subject),
  message: z
    .string()
    .trim()
    .min(10, 'Le message doit contenir au moins 10 caractères')
    .max(CONTACT_LIMITS.message),
  company: z.string().max(200).optional().default(''),
});
