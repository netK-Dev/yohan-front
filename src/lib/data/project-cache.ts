import { revalidatePath } from 'next/cache';

export function revalidateProjectPages(id: number): void {
  revalidatePath(`/realisations/${id}`);
  revalidatePath('/realisations');
  revalidatePath('/sitemap.xml');
}
