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

  it('restores votedId from localStorage on mount', () => {
    const getItem = jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('name-123');

    const { result } = renderHook(() => useVoting());

    expect(result.current.votedId).toBe('name-123');

    getItem.mockRestore();
  });

  it('stores id and updates state on castVote', () => {
    const getItem = jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);
    const setItem = jest.spyOn(Storage.prototype, 'setItem').mockImplementation(() => undefined);

    const { result } = renderHook(() => useVoting());

    act(() => {
      result.current.castVote('name-456');
    });

    expect(result.current.votedId).toBe('name-456');
    expect(setItem).toHaveBeenCalledWith(STORAGE_KEY, 'name-456');

    getItem.mockRestore();
    setItem.mockRestore();
  });

  it('removes item from localStorage and clears state on clearVote', () => {
    const getItem = jest.spyOn(Storage.prototype, 'getItem').mockReturnValue('name-123');
    const removeItem = jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => undefined);

    const { result } = renderHook(() => useVoting());

    act(() => {
      result.current.clearVote();
    });

    expect(result.current.votedId).toBeNull();
    expect(removeItem).toHaveBeenCalledWith(STORAGE_KEY);

    getItem.mockRestore();
    removeItem.mockRestore();
  });
});
