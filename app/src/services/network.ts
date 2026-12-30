export type NetworkStatus = 'online' | 'offline' | 'unknown';

export interface NetworkService {
  getStatus(): Promise<NetworkStatus>;
  isWifi(): Promise<boolean>;
  subscribe(listener: (status: NetworkStatus) => void): () => void;
}
