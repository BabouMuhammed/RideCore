export async function fetchAuthenticatedImage(
  uri: string,
  token: string,
  signal?: AbortSignal,
  fetcher: typeof fetch = fetch,
): Promise<Blob> {
  const response = await fetcher(uri, {
    headers: { Authorization: `Bearer ${token}` },
    signal,
  });
  if (!response.ok) throw new Error('Authenticated image unavailable');
  const image = await response.blob();
  if (image.size === 0) throw new Error('Authenticated image is empty');
  return image;
}
