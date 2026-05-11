import { POST } from '@/app/api/names/route';
import { MAX_NAME_LENGTH } from '@/lib/constants';
import { resetScheduler } from '@/lib/reset-scheduler';

jest.mock('firebase/firestore/lite', () => ({
  collection: jest.fn(),
  addDoc: jest.fn(),
  serverTimestamp: jest.fn(),
}));

jest.mock('@/lib/firebase-server', () => ({ db: {} }));

jest.mock('@/lib/reset-scheduler', () => ({
  resetScheduler: { notifyNameAdded: jest.fn() },
}));

function makeRequest(body: unknown): Request {
  return new Request('http://localhost/api/names', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

describe('POST /api/names', () => {
  it('returns 400 when name is empty string', async () => {
    jest.mocked(resetScheduler.notifyNameAdded).mockClear();
    const { addDoc } = jest.requireMock('firebase/firestore/lite');
    addDoc.mockResolvedValue({ id: 'abc' });

    const response = await POST(makeRequest({ name: '' }));
    const data = await response.json() as { error: string };

    expect(response.status).toBe(400);
    expect(data.error).toBe('Name is required');
    expect(addDoc).not.toHaveBeenCalled();
    expect(jest.mocked(resetScheduler.notifyNameAdded)).not.toHaveBeenCalled();
  });

  it('returns 400 when name exceeds MAX_NAME_LENGTH', async () => {
    const { addDoc } = jest.requireMock('firebase/firestore/lite');
    addDoc.mockResolvedValue({ id: 'abc' });

    const longName = 'a'.repeat(MAX_NAME_LENGTH + 1);
    const response = await POST(makeRequest({ name: longName }));
    const data = await response.json() as { error: string };

    expect(response.status).toBe(400);
    expect(data.error).toBe('Name exceeds 50 characters');
    expect(addDoc).not.toHaveBeenCalled();
  });

  it('returns 201 on valid name', async () => {
    jest.mocked(resetScheduler.notifyNameAdded).mockClear();
    const { addDoc, collection, serverTimestamp } = jest.requireMock('firebase/firestore/lite');
    addDoc.mockResolvedValue({ id: 'new-id' });
    collection.mockReturnValue({});
    serverTimestamp.mockReturnValue('mock-timestamp');

    const response = await POST(makeRequest({ name: 'Alice' }));
    const data = await response.json() as { id: string; name: string; votes: number };

    expect(response.status).toBe(201);
    expect(data.id).toBe('new-id');
    expect(data.name).toBe('Alice');
    expect(data.votes).toBe(0);
    expect(addDoc).toHaveBeenCalledWith(
      {},
      { name: 'Alice', votes: 0, createdAt: 'mock-timestamp' },
    );
    expect(jest.mocked(resetScheduler.notifyNameAdded)).toHaveBeenCalledTimes(1);
  });
});
