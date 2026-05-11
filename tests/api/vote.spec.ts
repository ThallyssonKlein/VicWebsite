import { POST } from '@/app/api/names/[id]/vote/route';

jest.mock('firebase/firestore/lite', () => ({
  doc: jest.fn(),
  getDoc: jest.fn(),
  updateDoc: jest.fn(),
  increment: jest.fn(),
}));

jest.mock('@/lib/firebase-server', () => ({ db: {} }));

function makeRequest(): Request {
  return new Request('http://localhost/api/names/test-id/vote', { method: 'POST' });
}

describe('POST /api/names/[id]/vote', () => {
  it('returns 404 when document does not exist', async () => {
    const { doc, getDoc } = jest.requireMock('firebase/firestore/lite');
    doc.mockReturnValue({});
    getDoc.mockResolvedValue({ exists: () => false });

    const response = await POST(makeRequest(), { params: { id: 'nonexistent-id' } });
    const data = await response.json() as { error: string };

    expect(response.status).toBe(404);
    expect(data.error).toBe('Name not found');
  });

  it('returns 204 when document exists', async () => {
    const { doc, getDoc, updateDoc, increment } = jest.requireMock('firebase/firestore/lite');
    doc.mockReturnValue({});
    getDoc.mockResolvedValue({ exists: () => true });
    updateDoc.mockResolvedValue(undefined);
    increment.mockReturnValue(1);

    const response = await POST(makeRequest(), { params: { id: 'existing-id' } });

    expect(response.status).toBe(204);
    expect(updateDoc).toHaveBeenCalledWith({}, { votes: 1 });
  });
});
