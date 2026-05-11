import { GET } from '@/app/api/cron/reset/route';

jest.mock('@/lib/firebase-admin-server', () => ({
  adminDb: {
    collection: jest.fn(),
    batch: jest.fn(),
  },
}));

function getAdminMocks() {
  return jest.requireMock('@/lib/firebase-admin-server') as {
    adminDb: {
      collection: jest.Mock;
      batch: jest.Mock;
    };
  };
}

function makeRequest(authHeader?: string): Request {
  return new Request('http://localhost/api/cron/reset', {
    method: 'GET',
    headers: authHeader ? { authorization: authHeader } : {},
  });
}

const CRON_SECRET = 'test-secret';

beforeEach(() => {
  jest.clearAllMocks();
  process.env.CRON_SECRET = CRON_SECRET;
});

afterEach(() => {
  delete process.env.CRON_SECRET;
});

describe('GET /api/cron/reset — authorization', () => {
  it('returns 401 when CRON_SECRET env var is not set', async () => {
    delete process.env.CRON_SECRET;

    const response = await GET(makeRequest(`Bearer ${CRON_SECRET}`));
    const data = await response.json() as { error: string };

    expect(response.status).toBe(401);
    expect(data.error).toBe('Unauthorized');
  });

  it('returns 401 when authorization header is missing', async () => {
    const response = await GET(makeRequest());
    const data = await response.json() as { error: string };

    expect(response.status).toBe(401);
    expect(data.error).toBe('Unauthorized');
  });

  it('returns 401 when authorization header has wrong secret', async () => {
    const response = await GET(makeRequest('Bearer wrong-secret'));
    const data = await response.json() as { error: string };

    expect(response.status).toBe(401);
    expect(data.error).toBe('Unauthorized');
  });

  it('returns 401 when authorization header has wrong scheme', async () => {
    const response = await GET(makeRequest(`Basic ${CRON_SECRET}`));
    const data = await response.json() as { error: string };

    expect(response.status).toBe(401);
    expect(data.error).toBe('Unauthorized');
  });
});

describe('GET /api/cron/reset — reset with 0 docs', () => {
  it('returns 200 and does not call batch when collection is empty', async () => {
    const { adminDb } = getAdminMocks();
    adminDb.collection.mockReturnValue({ get: jest.fn().mockResolvedValue({ docs: [] }) });

    const response = await GET(makeRequest(`Bearer ${CRON_SECRET}`));
    const data = await response.json() as { ok: boolean };

    expect(response.status).toBe(200);
    expect(data.ok).toBe(true);
    expect(adminDb.collection).toHaveBeenCalledWith('names');
    expect(adminDb.batch).not.toHaveBeenCalled();
  });
});

describe('GET /api/cron/reset — reset with <= 500 docs', () => {
  it('commits one batch for 3 docs', async () => {
    const { adminDb } = getAdminMocks();

    const mockCommit = jest.fn().mockResolvedValue(undefined);
    const mockDelete = jest.fn();
    adminDb.batch.mockReturnValue({ delete: mockDelete, commit: mockCommit });

    const fakeDocs = Array.from({ length: 3 }, (_, i) => ({ ref: `ref-${i}` }));
    adminDb.collection.mockReturnValue({ get: jest.fn().mockResolvedValue({ docs: fakeDocs }) });

    const response = await GET(makeRequest(`Bearer ${CRON_SECRET}`));

    expect(response.status).toBe(200);
    expect(adminDb.batch).toHaveBeenCalledTimes(1);
    expect(mockDelete).toHaveBeenCalledTimes(3);
    expect(mockCommit).toHaveBeenCalledTimes(1);
  });
});

describe('GET /api/cron/reset — reset with > 500 docs', () => {
  it('commits two batches for 501 docs', async () => {
    const { adminDb } = getAdminMocks();

    const mockCommit = jest.fn().mockResolvedValue(undefined);
    const mockDelete = jest.fn();
    adminDb.batch.mockReturnValue({ delete: mockDelete, commit: mockCommit });

    const fakeDocs = Array.from({ length: 501 }, (_, i) => ({ ref: `ref-${i}` }));
    adminDb.collection.mockReturnValue({ get: jest.fn().mockResolvedValue({ docs: fakeDocs }) });

    const response = await GET(makeRequest(`Bearer ${CRON_SECRET}`));

    expect(response.status).toBe(200);
    expect(adminDb.batch).toHaveBeenCalledTimes(2);
    expect(mockCommit).toHaveBeenCalledTimes(2);
  });
});

describe('GET /api/cron/reset — Firestore error handling', () => {
  it('returns 500 and logs error when Firestore throws', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    const { adminDb } = getAdminMocks();
    adminDb.collection.mockReturnValue({
      get: jest.fn().mockRejectedValue(new Error('Firestore unavailable')),
    });

    const response = await GET(makeRequest(`Bearer ${CRON_SECRET}`));
    const data = await response.json() as { error: string };

    expect(response.status).toBe(500);
    expect(data.error).toBe('Internal server error');
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      '[CronResetRoute] failed to reset names',
      expect.any(Error),
    );
    consoleErrorSpy.mockRestore();
  });
});
