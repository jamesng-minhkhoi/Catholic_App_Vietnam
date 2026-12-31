/** Joins what a row shows into what VoiceOver says, skipping anything missing. */
export function spoken(...parts: (string | undefined)[]): string {
  return parts.filter(Boolean).join(', ');
}
