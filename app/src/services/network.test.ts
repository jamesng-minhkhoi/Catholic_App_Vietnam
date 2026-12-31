import { expect, jest, test } from '@jest/globals';
import { addNetworkStateListener, getNetworkStateAsync, NetworkStateType } from 'expo-network';
import { networkService } from './network';

jest.mock('expo-network', () => ({
  getNetworkStateAsync: jest.fn(),
  addNetworkStateListener: jest.fn(),
  NetworkStateType: { NONE: 'NONE', UNKNOWN: 'UNKNOWN', WIFI: 'WIFI' },
}));

test('native snapshots and events distinguish unknown, disconnected and unreachable', async () => {
  const remove = jest.fn();
  const subscribe = jest.mocked(addNetworkStateListener);
  subscribe.mockReturnValue({ remove });
  const listener = jest.fn();
  const stop = networkService.subscribe(listener);
  const emit = subscribe.mock.calls[0][0];
  emit({ type: NetworkStateType.UNKNOWN, isConnected: false });
  emit({});
  emit({ type: NetworkStateType.NONE });
  emit({ isConnected: true, isInternetReachable: false });
  emit({ isConnected: true, isInternetReachable: true });
  expect(listener.mock.calls.flat()).toEqual(['unknown', 'unknown', 'offline', 'offline', 'online']);
  stop();
  expect(remove).toHaveBeenCalledTimes(1);
  jest.mocked(getNetworkStateAsync).mockResolvedValue({ type: NetworkStateType.WIFI, isConnected: true });
  expect(await networkService.getStatus()).toBe('online');
  expect(await networkService.isWifi()).toBe(true);
});
