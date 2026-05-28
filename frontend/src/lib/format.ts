export function formatDateHeader(date = new Date()) {
  return date
    .toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'long' })
    .replace('.', '')
    .toUpperCase()
}

export function formatMoney(value: number) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(value)
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })
}
