const CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

export function cloudinaryUrl(
  publicId: string | undefined,
  width = 900,
): string {
  if (!publicId) return "";
  if (publicId.startsWith("/") || publicId.startsWith("http")) return publicId;
  return `https://res.cloudinary.com/${CLOUD}/image/upload/f_auto,q_auto,w_${width}/${publicId}`;
}
