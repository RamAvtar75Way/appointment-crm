export const startOfDay = (date: Date): Date => {
  const next = new Date(date);
  next.setHours(0, 0, 0, 0);
  return next;
};

export const addDays = (date: Date, days: number): Date => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

export const startOfWeek = (date: Date): Date => {
  const base = startOfDay(date);
  const day = base.getDay();
  return addDays(base, -day);
};

export const startOfMonth = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth(), 1);
};

export const endOfMonth = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0);
};

export const isSameDay = (a: Date, b: Date): boolean => {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

export const getMonthGrid = (date: Date): Date[][] => {
  const start = startOfWeek(startOfMonth(date));
  const end = endOfMonth(date);
  const weeks: Date[][] = [];
  let current = start;

  while (current <= end || weeks.length < 6) {
    const week: Date[] = [];
    for (let i = 0; i < 7; i += 1) {
      week.push(current);
      current = addDays(current, 1);
    }
    weeks.push(week);
    if (current > end && weeks.length >= 6) {
      break;
    }
  }

  return weeks;
};

export const formatDateLabel = (date: Date): string => {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
};

export const toLocalInputValue = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

export const buildTimeSlots = (startHour: number, endHour: number, stepMinutes: number): number[] => {
  const slots: number[] = [];
  for (let minutes = startHour * 60; minutes <= endHour * 60; minutes += stepMinutes) {
    slots.push(minutes);
  }
  return slots;
};

export const minutesToLabel = (minutes: number): string => {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  const label = new Date(0, 0, 0, hours, mins).toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit"
  });
  return label;
};
