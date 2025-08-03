export function calculateEndDate(startDate: string, duration: number, customMonths?: number): string {
  const start = new Date(startDate)
  let end: Date

  if (duration === -1 && customMonths) {
    end = new Date(start.setMonth(start.getMonth() + customMonths))
  } else if (duration !== -1) {
    end = new Date(start.setMonth(start.getMonth() + duration))
  } else {
    return startDate
  }

  return end.toISOString().split('T')[0]
}

export function getCurrentDate(): string {
  return new Date().toISOString().split('T')[0]
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString()
} 