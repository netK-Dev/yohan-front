const ANIMATED_IMAGES = new Set([
  '/img/services/Hnet-image.webp',
  '/img/services/00a4567a-5ad4-4fcc-b13c-a9b9601849a5.webp',
]);

export function isAnimatedImage(src: string): boolean {
  return ANIMATED_IMAGES.has(src);
}
