// Powered by OnSpace.AI
// Timezone-aware date/time helpers (uses device locale & zone automatically).

export function formatMatchTime(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '--:--';
  }
}

export function formatMatchDate(iso: string): string {
  try {
    const d = new Date(iso);
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    const sameDay = d.toDateString() === today.toDateString();
    const isTomorrow = d.toDateString() === tomorrow.toDateString();
    if (sameDay) return 'Today';
    if (isTomorrow) return 'Tomorrow';
    return d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
  } catch {
    return '';
  }
}

export function formatCountdown(iso: string): string {
  try {
    const diffMs = new Date(iso).getTime() - Date.now();
    if (diffMs <= 0) return 'Starting now';
    const mins = Math.round(diffMs / 60000);
    if (mins < 60) return `in ${mins} min`;
    const hours = Math.floor(mins / 60);
    const rem = mins % 60;
    if (hours < 24) return rem > 0 ? `in ${hours}h ${rem}m` : `in ${hours}h`;
    const days = Math.floor(hours / 24);
    return `in ${days}d`;
  } catch {
    return '';
  }
}

export function timezoneLabel(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local time';
  } catch {
    return 'Local time';
  }
}
