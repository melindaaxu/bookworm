// "November 28, 2026 at 3:41 PM", shown in the reader's own time zone
export function formatDateTime(isoString) {
  return new Date(isoString).toLocaleString(undefined, {
    dateStyle: 'long',
    timeStyle: 'short',
  });
}