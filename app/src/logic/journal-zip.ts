/** Small, store-only ZIP writer. All filenames are fixed or validated opaque ASCII,
 * and the destination is only reached through the journal's explicit export action. */
const table = Uint32Array.from({ length: 256 }, (_, value) => {
  for (let bit = 0; bit < 8; bit++) value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
  return value;
});
function crc32(bytes: Uint8Array) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = table[(crc ^ byte) & 255] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function header(length: number, fields: readonly (readonly [number, number, number])[]) {
  const result = new Uint8Array(length); const view = new DataView(result.buffer);
  for (const [offset, size, value] of fields) {
    if (size === 2) view.setUint16(offset, value, true); else view.setUint32(offset, value, true);
  }
  return result;
}
const MAX_SIZE = 0xffffffff;
const validName = /^(journal\.json|photos\/[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}\.jpg)$/;
export class JournalZip {
  private offset = 0;
  private records: Uint8Array[] = [];
  private names = new Set<string>();
  constructor(private readonly write: (bytes: Uint8Array) => Promise<void>) {}
  private async append(bytes: Uint8Array) {
    if (this.offset + bytes.length > MAX_SIZE) throw new Error('journal-export-too-large');
    await this.write(bytes); this.offset += bytes.length;
  }
  async file(name: string, bytes: Uint8Array) {
    if (!validName.test(name) || this.names.has(name)) throw new Error('invalid-zip-name');
    if (this.names.size >= 65535 || bytes.length > MAX_SIZE) throw new Error('journal-export-too-large');
    const encoded = Uint8Array.from(name, character => character.charCodeAt(0));
    const size = bytes.length, crc = crc32(bytes), offset = this.offset;
    // DOS date is fixed to 1980-01-01; no original camera/file/device date metadata.
    const local = header(30, [[0,4,0x04034b50],[4,2,20],[12,2,33],[14,4,crc],[18,4,size],[22,4,size],[26,2,encoded.length]]);
    const central = header(46, [[0,4,0x02014b50],[4,2,20],[6,2,20],[14,2,33],[16,4,crc],[20,4,size],[24,4,size],[28,2,encoded.length],[42,4,offset]]);
    await this.append(local); await this.append(encoded); await this.append(bytes);
    this.records.push(central,encoded); this.names.add(name);
  }
  async finish() {
    const start = this.offset;
    for (const record of this.records) await this.append(record);
    await this.append(header(22, [[0,4,0x06054b50],[8,2,this.names.size],[10,2,this.names.size],[12,4,this.offset-start],[16,4,start]]));
  }
}
