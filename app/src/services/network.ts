import { addNetworkStateListener, getNetworkStateAsync, NetworkStateType, type NetworkState } from 'expo-network';

export type NetworkStatus = 'online' | 'offline' | 'unknown';

export interface NetworkService {
  getStatus(): Promise<NetworkStatus>;
  isWifi(): Promise<boolean>;
  subscribe(listener: (status: NetworkStatus) => void): () => void;
}

function status(state: NetworkState): NetworkStatus {
  if (state.type === NetworkStateType.UNKNOWN) return 'unknown';
  if (state.type === NetworkStateType.NONE || state.isConnected === false) return 'offline';
  const reachable = state.isInternetReachable ?? state.isConnected;
  if (reachable === undefined) return 'unknown';
  return reachable ? 'online' : 'offline';
}

export const networkService: NetworkService = {
  async getStatus() {
    return status(await getNetworkStateAsync());
  },
  async isWifi() {
    const state = await getNetworkStateAsync();
    return state.type === NetworkStateType.WIFI && state.isConnected !== false;
  },
  subscribe(listener) {
    const subscription = addNetworkStateListener(state => listener(status(state)));
    return () => subscription.remove();
  },
};
