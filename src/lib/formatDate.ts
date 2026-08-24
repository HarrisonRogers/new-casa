type DateFormatStyle = 'long' | 'short';

type DateValue = Date | number;

const dateFormatters: Record<DateFormatStyle, Intl.DateTimeFormat> = {
  long: new Intl.DateTimeFormat('en-NZ', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }),
  short: new Intl.DateTimeFormat('en-NZ', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }),
};

export function formatDate(value: DateValue, style: DateFormatStyle = 'short') {
  return dateFormatters[style].format(value);
}

export function formatIsoDateTime(value: DateValue) {
  return new Date(value).toISOString();
}

export function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;
  const parts = hours > 0 ? [hours, minutes, seconds] : [minutes, seconds];

  return parts.map((value) => String(value).padStart(2, '0')).join(':');
}

export function formatIsoDuration(totalSeconds: number) {
  return `PT${totalSeconds}S`;
}
