jest.mock('@/lib/firebase-admin-server', () => ({
  adminDb: {
    collection: jest.fn(),
    batch: jest.fn(),
  },
}));

jest.useFakeTimers();

afterAll(() => {
  jest.useRealTimers();
});

async function loadScheduler(envValue?: string) {
  jest.clearAllTimers();
  jest.resetModules();
  if (envValue !== undefined) {
    process.env.RESET_INTERVAL_MINUTES = envValue;
  } else {
    delete process.env.RESET_INTERVAL_MINUTES;
  }
  (globalThis as Record<string, unknown>).__resetTimer = null;
  return import('@/lib/reset-scheduler');
}

function getAdminMocks() {
  return jest.requireMock('@/lib/firebase-admin-server') as {
    adminDb: {
      collection: jest.Mock;
      batch: jest.Mock;
    };
  };
}

describe('ResetScheduler — no-op scenarios', () => {
  it('should not arm timer when RESET_INTERVAL_MINUTES is absent', async () => {
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    const { resetScheduler } = await loadScheduler(undefined);

    resetScheduler.notifyNameAdded();

    expect(setTimeoutSpy).not.toHaveBeenCalled();
    setTimeoutSpy.mockRestore();
  });

  it('should not arm timer when RESET_INTERVAL_MINUTES is "0"', async () => {
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    const { resetScheduler } = await loadScheduler('0');

    resetScheduler.notifyNameAdded();

    expect(setTimeoutSpy).not.toHaveBeenCalled();
    setTimeoutSpy.mockRestore();
  });

  it('should not arm timer when RESET_INTERVAL_MINUTES is "-1"', async () => {
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    const { resetScheduler } = await loadScheduler('-1');

    resetScheduler.notifyNameAdded();

    expect(setTimeoutSpy).not.toHaveBeenCalled();
    setTimeoutSpy.mockRestore();
  });

  it('should not arm timer when RESET_INTERVAL_MINUTES is "abc"', async () => {
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    const { resetScheduler } = await loadScheduler('abc');

    resetScheduler.notifyNameAdded();

    expect(setTimeoutSpy).not.toHaveBeenCalled();
    setTimeoutSpy.mockRestore();
  });
});

describe('ResetScheduler — timer arming', () => {
  it('should arm timer on first notifyNameAdded() with valid interval', async () => {
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    const { resetScheduler } = await loadScheduler('1');

    resetScheduler.notifyNameAdded();

    expect(setTimeoutSpy).toHaveBeenCalledTimes(1);
    expect(setTimeoutSpy).toHaveBeenCalledWith(expect.any(Function), 60_000);
    setTimeoutSpy.mockRestore();
  });

  it('should not arm a second timer before the first fires', async () => {
    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    const { resetScheduler } = await loadScheduler('1');

    resetScheduler.notifyNameAdded();
    resetScheduler.notifyNameAdded();

    expect(setTimeoutSpy).toHaveBeenCalledTimes(1);
    setTimeoutSpy.mockRestore();
  });
});

describe('ResetScheduler — executeReset with 0 docs', () => {
  it('should call collection but not batch when collection is empty', async () => {
    const { resetScheduler } = await loadScheduler('1');
    const { adminDb } = getAdminMocks();
    adminDb.collection.mockReturnValue({ get: jest.fn().mockResolvedValue({ docs: [] }) });

    resetScheduler.notifyNameAdded();
    await jest.runAllTimersAsync();

    expect(adminDb.collection).toHaveBeenCalledWith('names');
    expect(adminDb.batch).not.toHaveBeenCalled();
    expect((globalThis as Record<string, unknown>).__resetTimer).toBeNull();
  });
});

describe('ResetScheduler — executeReset with <= 500 docs', () => {
  it('should commit one batch with all doc refs', async () => {
    const { resetScheduler } = await loadScheduler('1');
    const { adminDb } = getAdminMocks();

    const mockCommit = jest.fn().mockResolvedValue(undefined);
    const mockDelete = jest.fn();
    adminDb.batch.mockReturnValue({ delete: mockDelete, commit: mockCommit });

    const fakeDocs = Array.from({ length: 3 }, (_, i) => ({ ref: `ref-${i}` }));
    adminDb.collection.mockReturnValue({ get: jest.fn().mockResolvedValue({ docs: fakeDocs }) });

    resetScheduler.notifyNameAdded();
    await jest.runAllTimersAsync();

    expect(adminDb.batch).toHaveBeenCalledTimes(1);
    expect(mockDelete).toHaveBeenCalledTimes(3);
    expect(mockCommit).toHaveBeenCalledTimes(1);
  });
});

describe('ResetScheduler — executeReset with > 500 docs', () => {
  it('should commit two batches serially for 501 docs', async () => {
    const { resetScheduler } = await loadScheduler('1');
    const { adminDb } = getAdminMocks();

    const mockCommit = jest.fn().mockResolvedValue(undefined);
    const mockDelete = jest.fn();
    adminDb.batch.mockReturnValue({ delete: mockDelete, commit: mockCommit });

    const fakeDocs = Array.from({ length: 501 }, (_, i) => ({ ref: `ref-${i}` }));
    adminDb.collection.mockReturnValue({ get: jest.fn().mockResolvedValue({ docs: fakeDocs }) });

    resetScheduler.notifyNameAdded();
    await jest.runAllTimersAsync();

    expect(adminDb.batch).toHaveBeenCalledTimes(2);
    expect(mockCommit).toHaveBeenCalledTimes(2);
  });
});

describe('ResetScheduler — re-arm after timer fires', () => {
  it('should arm a new timer after executeReset completes', async () => {
    const { resetScheduler } = await loadScheduler('1');
    const { adminDb } = getAdminMocks();
    adminDb.collection.mockReturnValue({ get: jest.fn().mockResolvedValue({ docs: [] }) });

    resetScheduler.notifyNameAdded();
    await jest.runAllTimersAsync();

    const setTimeoutSpy = jest.spyOn(global, 'setTimeout');
    resetScheduler.notifyNameAdded();

    expect(setTimeoutSpy).toHaveBeenCalledTimes(1);
    setTimeoutSpy.mockRestore();
  });
});

describe('ResetScheduler — Firestore error handling', () => {
  it('should log error and clear timer handle when get throws', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);

    const { resetScheduler } = await loadScheduler('1');
    const { adminDb } = getAdminMocks();
    adminDb.collection.mockReturnValue({
      get: jest.fn().mockRejectedValue(new Error('Firestore unavailable')),
    });

    resetScheduler.notifyNameAdded();
    await jest.runAllTimersAsync();

    expect(consoleErrorSpy).toHaveBeenCalledWith(
      '[ResetScheduler] failed to reset names',
      expect.any(Error),
    );
    expect((globalThis as Record<string, unknown>).__resetTimer).toBeNull();
    consoleErrorSpy.mockRestore();
  });
});
