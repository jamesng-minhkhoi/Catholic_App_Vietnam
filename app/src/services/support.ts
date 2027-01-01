import { isRunningInExpoGo } from 'expo';
import type { ProductCommon, Purchase } from 'expo-iap';
import { Platform } from 'react-native';
import { loadStore } from './support-store';

const ids = ['ngaymoi.tip.small', 'ngaymoi.tip.medium', 'ngaymoi.tip.large'];
type Tip = Pick<ProductCommon, 'id' | 'displayPrice'>;
type Status = 'loading' | 'preview' | 'unavailable' | 'empty' | 'ready' | 'pending' | 'cancelled' | 'failed' | 'finished';
type Snapshot = { status: Status; products: Tip[]; requestedId?: string };
const listeners = new Set<() => void>();
let snapshot: Snapshot = { status: 'loading', products: [] };
type Store = typeof import('expo-iap');
let started = false;
let submit: ((sku: string) => Promise<void>) | undefined;

function publish(status: Status, products = snapshot.products, requestedId = snapshot.requestedId) {
  snapshot = { status, products, requestedId };
  listeners.forEach(notify => notify());
}

export function supportSnapshot() {
  return snapshot;
}

export function requestTip(id: string) {
  if (snapshot.status !== 'ready' && snapshot.status !== 'cancelled') return;
  if (snapshot.products.some(product => product.id === id)) return submit?.(id);
}

// Keep one StoreKit listener pair for the app session, including while the page is closed.
export function subscribeSupport(notify: () => void) {
  listeners.add(notify);
  if (!started) {
    started = true;
    void connect().catch(() => publish('unavailable'));
  }
  return () => { listeners.delete(notify); };
}

async function connect() {
  if (!__DEV__) return publish('unavailable');
  if (process.env.EXPO_PUBLIC_SUPPORT_MODE === 'preview') {
    const prices = ['49.000 ₫', '99.000 ₫', '199.000 ₫'];
    return publish('preview', ids.map((id, i) => ({ id, displayPrice: prices[i] })));
  }
  if (process.env.EXPO_PUBLIC_SUPPORT_MODE !== 'sandbox' ||
      Platform.OS !== 'ios' || isRunningInExpoGo()) return publish('unavailable');

  const store = await loadStore();
  if (!await store.initConnection() || !await store.canMakePaymentsIOS()) return publish('unavailable');
  if (!await sandbox(store)) return publish('unavailable');
  const products = await loadProducts(store);
  if (!products.length) return publish('empty');
  listen(store);
  publish('ready', products);
}

async function sandbox(store: Store) {
  const app = await store.verifyAppOwnership();
  return app.status === 'licensed' && app.storeId === 'apple' &&
    app.appTransactionIOS?.environment.toLowerCase() === 'sandbox';
}

async function loadProducts(store: Store): Promise<Tip[]> {
  const catalog = await store.fetchProducts({ skus: ids, type: 'in-app' });
  const products: Tip[] = [];
  for (const id of ids) {
    const product = catalog?.find(item => item.id === id);
    if (product?.platform !== 'ios' || product.type !== 'in-app' ||
        product.typeIOS !== 'consumable' || !product.displayPrice.trim()) return [];
    products.push({ id, displayPrice: product.displayPrice });
  }

  return products;
}

function validPurchase(purchase: Purchase) {
  return purchase.purchaseState === 'purchased' && purchase.id && purchase.store === 'apple' &&
    'environmentIOS' in purchase && purchase.environmentIOS?.toLowerCase() === 'sandbox' &&
    purchase.revocationDateIOS == null;
}

function listen(store: Store) {
  let active: string | undefined;
  let finishing = false;
  function fail(error: unknown) {
    if (!active || finishing) return;
    const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
    if (code === store.ErrorCode.Pending || code === store.ErrorCode.DeferredPayment) return;
    active = undefined;
    publish(code === store.ErrorCode.UserCancelled ? 'cancelled' : 'failed');
  }
  async function update(purchase: Purchase) {
    if (!active || purchase.productId !== active || finishing) return;
    if (purchase.purchaseState === 'pending') return;
    finishing = true;
    try {
      if (!validPurchase(purchase) || !await store.isTransactionVerifiedIOS(active) ||
          (await store.latestTransactionIOS(active))?.id !== purchase.id) return publish('failed');
      await store.finishTransaction({ purchase, isConsumable: true });
      publish('finished');
    } catch {
      publish('failed');
    } finally {
      active = undefined;
      finishing = false;
    }
  }
  store.purchaseUpdatedListener(update);
  store.purchaseErrorListener(error => {
    if (!error.productId || error.productId === active) fail(error);
  });
  submit = async sku => {
    publish('pending', snapshot.products, sku);
    try {
      if (!await sandbox(store)) return publish('unavailable', []);
      active = sku;
      await store.requestPurchase({ type: 'in-app', request: { apple: { sku } } });
    } catch (error) {
      if (active === sku) fail(error);
      else if (snapshot.status === 'pending' && !active) publish('failed');
    }
  };
}
