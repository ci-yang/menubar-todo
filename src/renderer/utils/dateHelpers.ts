/**
 * Date helper utilities
 */

export const isToday = (date: Date): boolean => {
  const today = new Date();
  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
};

export const isTomorrow = (date: Date): boolean => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return (
    date.getDate() === tomorrow.getDate() &&
    date.getMonth() === tomorrow.getMonth() &&
    date.getFullYear() === tomorrow.getFullYear()
  );
};

export const isPast = (date: Date): boolean => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const compareDate = new Date(date);
  compareDate.setHours(0, 0, 0, 0);
  return compareDate < today;
};

export const isAfter = (date1: Date, date2: Date): boolean => {
  return date1 > date2;
};

export const startOfDay = (date: Date): Date => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};

export const endOfDay = (date: Date): Date => {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
};

export const format = (date: Date, formatString: string): string => {
  const d = new Date(date);
  
  const formats: { [key: string]: () => string } = {
    'EEEE': () => d.toLocaleDateString('en-US', { weekday: 'long' }),
    'MMMM': () => d.toLocaleDateString('en-US', { month: 'long' }),
    'MMM': () => d.toLocaleDateString('en-US', { month: 'short' }),
    'd': () => d.getDate().toString(),
    'yyyy': () => d.getFullYear().toString(),
    'h': () => {
      const hours = d.getHours();
      return (hours === 0 ? 12 : hours > 12 ? hours - 12 : hours).toString();
    },
    'mm': () => d.getMinutes().toString().padStart(2, '0'),
    'a': () => d.getHours() >= 12 ? 'PM' : 'AM'
  };
  
  // Replace format patterns
  if (formatString === 'EEEE, MMMM d') {
    return `${formats['EEEE']()}, ${formats['MMMM']()} ${formats['d']()}`;
  }
  
  if (formatString === 'MMM d') {
    return `${formats['MMM']()} ${formats['d']()}`;
  }
  
  if (formatString === 'h:mm a') {
    return `${formats['h']()}:${formats['mm']()} ${formats['a']()}`;
  }
  
  return d.toLocaleDateString();
};

export const getWeekDateRange = (): { start: Date; end: Date } => {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1); // Adjust for Sunday
  
  const start = new Date(today.setDate(diff));
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  
  return { start, end };
};

export const getMonthDateRange = (): { start: Date; end: Date } => {
  const today = new Date();
  
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  start.setHours(0, 0, 0, 0);
  
  const end = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  end.setHours(23, 59, 59, 999);
  
  return { start, end };
};