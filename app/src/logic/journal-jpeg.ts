/** Keep only the JPEG codestream and basic rendering markers. Never retain EXIF, XMP,
 * IPTC, ICC, comments, thumbnails or data after EOI. Fail closed for malformed output. */
const INVALID = 'journal-photo-invalid-jpeg';
const MAX_SIDE = 2048;
function isRestart(marker: number) { return marker >= 0xd0 && marker <= 0xd7; }
function validateMarker(marker: number | undefined) {
  if (marker === undefined || marker === 0 || marker === 0xd8 || isRestart(marker) || marker < 0xc0) throw new Error(INVALID);
}
function segmentEnd(input: Uint8Array, read: number) {
  if (read + 2 > input.length) throw new Error(INVALID);
  const size = input[read] * 256 + input[read + 1]; const end = read + size;
  if (size < 2 || end > input.length) throw new Error(INVALID);
  return end;
}
function keepSegment(input: Uint8Array, marker: number, read: number, end: number) {
  const app = marker >= 0xe0 && marker <= 0xef;
  if (!app) return marker !== 0xfe;
  const signature = input.slice(read+2, read+7).join(',');
  if (marker === 0xe0) return end-read === 16 && signature === '74,70,73,70,0' && input[end-2] === 0 && input[end-1] === 0;
  return marker === 0xee && end-read === 14 && signature === '65,100,111,98,101';
}
function validateFrame(input: Uint8Array, read: number, end: number) {
  if (end-read < 8) throw new Error(INVALID);
  const height = input[read+3]*256 + input[read+4]; const width = input[read+5]*256 + input[read+6];
  if (!width || !height || Math.max(width,height) > MAX_SIDE) throw new Error('journal-photo-dimensions');
}
type ParseState = { read: number; write: number; scanning: boolean; seenScan: boolean; seenFrame: boolean; finished: boolean };
function copy(input: Uint8Array, output: Uint8Array, start: number, end: number, state: ParseState) {
  output.set(input.subarray(start,end),state.write); state.write += end-start; state.read = end;
}
function endImage(input: Uint8Array, output: Uint8Array, state: ParseState) {
  if (!state.seenScan || !state.seenFrame || state.read !== input.length) throw new Error(INVALID);
  output.set([0xff,0xd9],state.write); state.write += 2; state.finished = true;
}
function parseSegment(input: Uint8Array, output: Uint8Array, state: ParseState, marker: number, start: number) {
  validateMarker(marker);
  const read = state.read; const end = segmentEnd(input,read);
  if (keepSegment(input,marker,read,end)) copy(input,output,start,end,state);
  if (marker === 0xc0 || marker === 0xc2) { validateFrame(input,read,end); state.seenFrame = true; }
  if (marker === 0xda) { state.scanning = true; state.seenScan = true; }
  state.read = end;
}
function parseNext(input: Uint8Array, output: Uint8Array, state: ParseState) {
  const start = state.read;
  if (input[start] !== 0xff) {
    if (!state.scanning) throw new Error(INVALID);
    copy(input,output,start,start+1,state); return;
  }
  while (input[state.read] === 0xff) state.read++;
  const marker = input[state.read++];
  if (state.scanning && (marker === 0 || isRestart(marker))) { copy(input,output,start,state.read,state); return; }
  state.scanning = false;
  if (marker === 0xd9) endImage(input,output,state); else parseSegment(input,output,state,marker,start);
}
export function cleanJournalJpeg(input: Uint8Array): Uint8Array {
  if (input.length < 4 || input[0] !== 0xff || input[1] !== 0xd8) throw new Error('journal-photo-not-jpeg');
  const output = new Uint8Array(input.length); output.set(input.subarray(0,2));
  const state: ParseState = { read: 2, write: 2, scanning: false, seenScan: false, seenFrame: false, finished: false };
  while (state.read < input.length) parseNext(input,output,state);
  if (!state.finished) throw new Error(INVALID);
  return output.slice(0,state.write);
}
