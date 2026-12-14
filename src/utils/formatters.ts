export function formatDateTime(ts: number): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(ts));
}

export function formatTimeRange(start: number, end: number): string {
  const day = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(start));
  const t1 = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(start));
  const t2 = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(end));
  return `${day} · ${t1} – ${t2}`;
}

export function formatCountdown(startTime: number, now: number = Date.now()): {
  label: string;
  hasStarted: boolean;
} {
  const diff = startTime - now;
  if (diff <= 0) {
    const elapsedMins = Math.max(1, Math.floor(Math.abs(diff) / (60 * 1000)));
    if (elapsedMins < 60) {
      return {
        label: `Started ${elapsedMins}m ago — awaiting mentor completion`,
        hasStarted: true,
      };
    }
    const hrs = Math.floor(elapsedMins / 60);
    const mins = elapsedMins % 60;
    return {
      label: `Started ${hrs}h ${mins}m ago — awaiting mentor completion`,
      hasStarted: true,
    };
  }

  const totalMins = Math.floor(diff / (60 * 1000));
  const days = Math.floor(totalMins / (24 * 60));
  const hours = Math.floor((totalMins % (24 * 60)) / 60);
  const mins = totalMins % 60;

  if (days > 0) {
    return { label: `Starts in ${days}d ${hours}h`, hasStarted: false };
  }
  if (hours > 0) {
    return {
      label: `Starts in ${String(hours).padStart(2, '0')}h ${String(mins).padStart(2, '0')}m`,
      hasStarted: false,
    };
  }
  return { label: `Starts in ${Math.max(1, mins)}m`, hasStarted: false };
}

export function exportCsvFile(filename: string, rows: string[][]) {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
        .join(',')
    )
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
