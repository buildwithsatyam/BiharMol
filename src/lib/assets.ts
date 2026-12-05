export function getPublicAssetPath(assetPath: string): string {
  const normalizedAssetPath = assetPath.startsWith("/")
    ? assetPath
    : `/${assetPath}`;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

  return `${basePath}${normalizedAssetPath}`;
}
