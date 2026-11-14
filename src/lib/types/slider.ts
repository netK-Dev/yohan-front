import { z } from 'zod';

export interface SliderMedia {
  id: number;
  title: string;
  description?: string | null;
  mediaUrl: string;
  mediaPath?: string | null;
  mediaType: string;
  category?: string | null;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSliderMediaInput {
  title: string;
  description?: string;
  mediaUrl: string;
  mediaPath?: string;
  mediaType: string;
  category?: string;
  order?: number;
  isActive?: boolean;
}

export interface UpdateSliderMediaInput {
  title?: string;
  description?: string;
  mediaUrl?: string;
  mediaPath?: string;
  mediaType?: string;
  category?: string;
  order?: number;
  isActive?: boolean;
}

export const SLIDER_MEDIA_TYPES = ['image', 'gif'] as const;

export const SLIDER_CATEGORIES = [
  'Sculpture',
  'Produit',
  'Environnement',
  'Character',
  'Animation',
  'VFX',
  'Motion Design',
] as const;

export type SliderMediaType = (typeof SLIDER_MEDIA_TYPES)[number];
export type SliderCategory = (typeof SLIDER_CATEGORIES)[number];

export const CreateSliderMediaSchema = z.object({
  title: z.string().trim().min(1, 'Le titre est requis').max(100),
  description: z.string().max(1000).optional(),
  mediaUrl: z
    .string()
    .url('URL du média invalide')
    .refine(
      (value) => /^https?:\/\//i.test(value),
      'Une URL HTTP ou HTTPS est requise'
    ),
  mediaPath: z.string().max(1024).optional(),
  mediaType: z.enum(SLIDER_MEDIA_TYPES).default('image'),
  category: z.string().max(100).optional(),
  order: z.number().int().nonnegative().max(2_147_483_647).default(0),
  isActive: z.boolean().default(true),
});

export const UpdateSliderMediaSchema = CreateSliderMediaSchema.partial().extend(
  {
    mediaType: CreateSliderMediaSchema.shape.mediaType
      .removeDefault()
      .optional(),
    order: CreateSliderMediaSchema.shape.order.removeDefault().optional(),
    isActive: CreateSliderMediaSchema.shape.isActive.removeDefault().optional(),
  }
);
