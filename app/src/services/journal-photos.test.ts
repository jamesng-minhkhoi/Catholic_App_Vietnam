import { beforeEach, expect, jest, test } from '@jest/globals';
import { pickJournalPhoto } from './journal-photos';
const mockFiles = new Map<string, Uint8Array>();
const mockCamera = jest.fn<(...args: unknown[]) => Promise<unknown>>(); const mockLibrary = jest.fn<(...args: unknown[]) => Promise<unknown>>(); const mockPermission = jest.fn<() => Promise<unknown>>(); const mockManipulate = jest.fn<(...args: unknown[]) => unknown>();
const mockRoot = { uri: 'file:///app/Documents/journal' };
const mockPrepare = jest.fn(async () => mockRoot);
const mockMarker = (id: number, bytes: number[]) => [0xff,id,0,bytes.length+2,...bytes];
const mockFrame = mockMarker(0xc0,[8,0,4,0,4,1,1,0x11,0]);
const mockScan = [...mockMarker(0xda,[1,1,0,0,63,0]),1,0xff,0xd9];
const mockJpeg = Uint8Array.from([0xff,0xd8,...mockMarker(0xe1,[69,120,105,102,0,0,12]),...mockFrame,...mockScan]);
jest.mock('./journal-privacy', () => ({ journalDirectory: () => mockRoot, prepareJournalDirectory: () => mockPrepare() }));
jest.mock('expo-image-picker', () => ({ launchCameraAsync: (...args: unknown[]) => mockCamera(...args), launchImageLibraryAsync: (...args: unknown[]) => mockLibrary(...args), requestCameraPermissionsAsync: () => mockPermission() }));
jest.mock('expo-image-manipulator', () => ({ ImageManipulator: { manipulate: (...args: unknown[]) => mockManipulate(...args) }, SaveFormat: { JPEG: 'jpeg' } }));
jest.mock('expo-file-system', () => ({
  Paths: { cache: { uri: 'file:///app/Cache/' } },
  Directory: class { create() {} },
  File: class {
    uri: string;
    constructor(...parts: (string | { uri: string })[]) { this.uri = parts.map(part => typeof part === 'string' ? part : part.uri).join('/'); }
    get exists() { return mockFiles.has(this.uri); }
    create() { mockFiles.set(this.uri, new Uint8Array()); }
    write(bytes: Uint8Array) { mockFiles.set(this.uri,bytes); }
    bytes() { return mockFiles.get(this.uri); }
    delete() { mockFiles.delete(this.uri); }
    async move(destination: { uri: string }) { const bytes = mockFiles.get(this.uri); if (!bytes) throw new Error('missing'); mockFiles.set(destination.uri, bytes); mockFiles.delete(this.uri); this.uri = destination.uri; }
  },
}));
beforeEach(() => { jest.clearAllMocks(); mockFiles.clear(); });
test('camera denied leaves photo optional and never opens camera or manipulator', async () => {
  mockPermission.mockResolvedValueOnce({ granted: false });
  await expect(pickJournalPhoto('new','camera')).rejects.toThrow('journal-camera-denied');
  expect(mockCamera).not.toHaveBeenCalled(); expect(mockManipulate).not.toHaveBeenCalled();
});
test('library cancellation requires no camera permission and writes nothing', async () => {
  mockLibrary.mockResolvedValueOnce({ canceled: true, assets: null });
  await expect(pickJournalPhoto('new')).resolves.toBeNull();
  expect(mockPermission).not.toHaveBeenCalled(); expect(mockFiles.size).toBe(0);
});
const imageDimensions = (side: number) => ({ width: side, height: side });
const decodeDimensions = (side: number) => ({ maxWidth: side, maxHeight: side });
test('reencoded metadata is removed, temporary cache files deleted, external original untouched', async () => {
  const original = 'file:///outside/original.jpg'; const cache = 'file:///app/Cache/encoded.jpg';
  mockFiles.set(original, mockJpeg); mockFiles.set(cache, mockJpeg);
  mockLibrary.mockResolvedValueOnce({ canceled: false, assets: [{ uri: original }] });
  mockManipulate.mockReturnValueOnce({ renderAsync: async () => ({ ...imageDimensions(4), saveAsync: async () => ({ uri: cache }) }) });
  await expect(pickJournalPhoto('new')).resolves.toBe('photos/new.jpg');
  expect(mockFiles.has(original)).toBe(true); expect(mockFiles.has(cache)).toBe(false);
  expect([...mockFiles.get('file:///app/Documents/journal/photos/new.jpg')!]).toEqual([0xff,0xd8,...mockFrame,...mockScan]);
  expect(mockManipulate).toHaveBeenCalledWith(original,decodeDimensions(2048));
});
