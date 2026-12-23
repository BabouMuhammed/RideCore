import { createDriverApi } from '../src/services/driver-api';
import { fetchAuthenticatedImage } from '../src/services/authenticated-image';
import { trip } from '../src/services/journey-api';
import { tripFixture } from './journey-fixtures';

function fetcherFor(data: unknown, status = 200) {
  const fetcher = jest.fn().mockResolvedValue({
    ok: status < 400,
    status,
    json: async () =>
      status < 400
        ? { success: true, data }
        : { success: false, error: { message: 'Invalid image' } },
  });
  return {
    fetcher,
    api: createDriverApi('https://api.example.test/api', fetcher),
  };
}

test('driver photo upload sends authenticated image bytes and validates result', async () => {
  const file = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0x01])], {
    type: 'image/jpeg',
  });
  const h = fetcherFor({ photoAvailable: true });
  await expect(
    h.api.savePhoto('driver-token', file, 'image/jpeg'),
  ).resolves.toBe(true);
  expect(h.fetcher).toHaveBeenCalledWith(
    'https://api.example.test/api/drivers/photo',
    expect.objectContaining({
      method: 'PUT',
      body: file,
      headers: {
        Authorization: 'Bearer driver-token',
        'Content-Type': 'image/jpeg',
        Accept: 'application/json',
      },
    }),
  );
});

test.each([
  ['image/svg+xml', new Blob(['<svg/>'], { type: 'image/svg+xml' })],
  ['image/jpeg', new Blob([], { type: 'image/jpeg' })],
  [
    'image/png',
    new Blob([new Uint8Array(5 * 1024 * 1024 + 1)], { type: 'image/png' }),
  ],
])('rejects unsupported or invalid photo upload (%s)', async (type, file) => {
  const h = fetcherFor({ photoAvailable: true });
  await expect(
    h.api.savePhoto('driver-token', file, type),
  ).rejects.toMatchObject({
    kind: 'validation',
  });
  expect(h.fetcher).not.toHaveBeenCalled();
});

test('ride DTO keeps real driver identity and verified vehicle fields', () => {
  const value = trip({
    ...tripFixture,
    driverDetails: {
      firstName: 'Actual',
      lastName: 'Driver',
      rating: 4.8,
      verificationStatus: 'approved',
      photoAvailable: true,
    },
    vehicle: {
      make: 'Actual make',
      model: 'Actual model',
      color: 'Actual colour',
      plateNumber: 'ABC123',
      verificationStatus: 'approved',
    },
  });
  expect(value.driverDetails).toMatchObject({
    firstName: 'Actual',
    lastName: 'Driver',
    photoAvailable: true,
  });
  expect(value.vehicle).toMatchObject({
    make: 'Actual make',
    model: 'Actual model',
    color: 'Actual colour',
    plateNumber: 'ABC123',
    verificationStatus: 'approved',
  });
});

test('authenticated image fetch sends the rider token and returns binary image data', async () => {
  const image = new Blob([new Uint8Array([0xff, 0xd8, 0xff])], {
    type: 'image/jpeg',
  });
  const fetcher = jest.fn().mockResolvedValue({
    ok: true,
    blob: async () => image,
  }) as unknown as typeof fetch;
  const signal = new AbortController().signal;
  await expect(
    fetchAuthenticatedImage(
      'https://api.example.test/api/rides/ride-1/driver-photo',
      'rider-token',
      signal,
      fetcher,
    ),
  ).resolves.toBe(image);
  expect(fetcher).toHaveBeenCalledWith(
    'https://api.example.test/api/rides/ride-1/driver-photo',
    {
      headers: { Authorization: 'Bearer rider-token' },
      signal,
    },
  );
});

test('authenticated image fetch rejects denied or empty image responses', async () => {
  const denied = jest
    .fn()
    .mockResolvedValue({ ok: false }) as unknown as typeof fetch;
  await expect(
    fetchAuthenticatedImage(
      'https://api.example.test/api/rides/ride-1/driver-photo',
      'rider-token',
      undefined,
      denied,
    ),
  ).rejects.toThrow('Authenticated image unavailable');
  const empty = jest.fn().mockResolvedValue({
    ok: true,
    blob: async () => new Blob(),
  }) as unknown as typeof fetch;
  await expect(
    fetchAuthenticatedImage(
      'https://api.example.test/api/rides/ride-1/driver-photo',
      'rider-token',
      undefined,
      empty,
    ),
  ).rejects.toThrow('Authenticated image is empty');
});
