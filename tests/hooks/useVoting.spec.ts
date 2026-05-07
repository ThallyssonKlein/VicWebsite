/**
 * @jest-environment jsdom
 */
import { renderHook, act } from '@testing-library/react';
import { useVoting } from '@/hooks/useVoting';
import { STORAGE_KEY } from '@/lib/constants';

describe('useVoting', () => {
  it('returns votedId null when localStorage is empty', () => {
    const getItem = jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

    const { result } = renderHook(() => useVoting());

    expect(result.current.votedId).toBeNull();

    getItem.mockRestore();
  });

  it('returns stored id after castVote is called', () => {
    const getItem = jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
    const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => undefined);

    const { result } = renderHook(() => useVoting());

    act(() => {
      result.current.castVote('name-123');
    });

    expect(result.current.votedId).toBe('name-123');
    expect(setItem).toHaveBeenCalledWith(STORAGE_KEY, 'name-123');

    getItem.mockRestore();
    setItem.mockRestore();
  });
});
