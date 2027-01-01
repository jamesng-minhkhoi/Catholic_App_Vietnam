/// <reference types="jest" />

const sku = 'ngaymoi.tip.medium';
const transaction: import('expo-iap').PurchaseIOS = {
  transactionId: '123', transactionDate: 1, storeId: 'apple', quantity: 1, isAutoRenewing: false,
  id: '123', productId: sku, purchaseState: 'purchased', store: 'apple', environmentIOS: 'Sandbox' };
const catalog = ['large', 'small', 'medium'].map((size, i) => ({
  id: 'ngaymoi.tip.' + size, displayPrice: ['¥800', '¥200', '¥400'][i],
  platform: 'ios', type: 'in-app', typeIOS: 'consumable',
}));

async function setup(mode = 'sandbox', products = catalog, environment = 'Sandbox', go = false) {
  jest.resetModules();
  process.env.EXPO_PUBLIC_SUPPORT_MODE = mode;
  jest.doMock('expo', () => ({ isRunningInExpoGo: () => go }));
  jest.doMock('react-native', () => ({ Platform: { OS: 'ios' } }));
  const store = {
    initConnection: jest.fn(async () => true),
    canMakePaymentsIOS: async () => true,
    verifyAppOwnership: jest.fn(async () => ({ status: 'licensed', storeId: 'apple', appTransactionIOS: { environment } })),
    fetchProducts: async () => products,
    ErrorCode: { Pending: 'pending', DeferredPayment: 'deferred-payment', UserCancelled: 'user-cancelled' },
    purchaseUpdatedListener: jest.fn<void, [(event: typeof transaction) => Promise<void>]>(),
    purchaseErrorListener: jest.fn<void, [(error: { code: string }) => void]>(),
    requestPurchase: jest.fn<Promise<void>, Parameters<typeof import('expo-iap')['requestPurchase']>>(),
    isTransactionVerifiedIOS: jest.fn(async () => true),
    latestTransactionIOS: async () => transaction,
    finishTransaction: jest.fn<Promise<void>, Parameters<typeof import('expo-iap')['finishTransaction']>>(),
  };
  jest.doMock('./support-store', () => ({ loadStore: async () => store }));
  const service = jest.requireActual<typeof import('./support')>('./support');
  await new Promise<void>(resolve => service.subscribeSupport(resolve));
  return { ...service, store };
}

test('off, Expo Go, production and incomplete catalogs cannot initiate tips', async () => {
  for (const session of [await setup('off'), await setup('sandbox', catalog, 'Sandbox', true),
    await setup('sandbox', catalog, 'Production'), await setup('sandbox', catalog.slice(1))]) {
    expect(session.supportSnapshot().products).toEqual([]);
    expect(['unavailable', 'empty']).toContain(session.supportSnapshot().status);
    await session.requestTip(sku);
    expect(session.store.requestPurchase).not.toHaveBeenCalled();
  }
});

test('rechecks the sandbox immediately before dispatch', async () => {
  const { requestTip, store, supportSnapshot } = await setup();
  store.verifyAppOwnership.mockResolvedValue({ status: 'licensed', storeId: 'apple', appTransactionIOS: { environment: 'Production' } });
  await requestTip(sku);
  expect(store.requestPurchase).not.toHaveBeenCalled();
  expect(supportSnapshot().status).toBe('unavailable');
});

test('orders exact store prices, locks repeated taps and waits for verified consumable completion', async () => {
  const { requestTip, supportSnapshot, store } = await setup();
  expect(supportSnapshot().products.map(p => p.displayPrice)).toEqual(['¥200', '¥400', '¥800']);
  await Promise.all([requestTip(sku), requestTip(sku)]);
  expect(store.requestPurchase).toHaveBeenCalledTimes(1);
  expect(store.requestPurchase).toHaveBeenCalledWith({ type: 'in-app', request: { apple: { sku } } });
  const update = store.purchaseUpdatedListener.mock.calls[0][0];
  await update({ ...transaction, purchaseState: 'pending' });
  await update({ ...transaction, productId: 'other' });
  expect(supportSnapshot()).toMatchObject({ status: 'pending', requestedId: sku });
  expect(store.finishTransaction).not.toHaveBeenCalled();
  await Promise.all([update(transaction), update(transaction)]);
  expect(store.finishTransaction).toHaveBeenCalledTimes(1);
  expect(store.finishTransaction).toHaveBeenCalledWith({ purchase: transaction, isConsumable: true });
  expect(supportSnapshot().status).toBe('finished');
});

test('cancellation permits a fresh request and errors never confirm it', async () => {
  const { requestTip, supportSnapshot, store } = await setup();
  const error = store.purchaseErrorListener.mock.calls[0][0];
  await requestTip(sku);
  error({ code: 'user-cancelled' });
  expect(supportSnapshot().status).toBe('cancelled');
  await requestTip(sku);
  error({ code: 'purchase-error' });
  expect(supportSnapshot().status).toBe('failed');
  expect(store.finishTransaction).not.toHaveBeenCalled();
});

test.each(['unverified', 'finish rejected'])('%s never confirms a tip', async reason => {
  const { requestTip, supportSnapshot, store } = await setup();
  store.isTransactionVerifiedIOS.mockResolvedValue(reason !== 'unverified');
  store.finishTransaction.mockRejectedValue(new Error());
  await requestTip(sku);
  await store.purchaseUpdatedListener.mock.calls[0][0](transaction);
  expect(store.finishTransaction).toHaveBeenCalledTimes(reason === 'unverified' ? 0 : 1);
  expect(supportSnapshot().status).toBe('failed');
});
