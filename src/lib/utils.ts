import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatToRelativeTimestamp = (
  input: string | number | Date,
): string => {
  const now = new Date();
  const date = new Date(input);
  const diffMs = now.getTime() - date.getTime();

  if (diffMs < 0) return 'in the future';

  const intervals = [
    { unit: 'y', ms: 365 * 24 * 60 * 60 * 1000 },
    { unit: 'mo', ms: 30 * 24 * 60 * 60 * 1000 },
    { unit: 'w', ms: 7 * 24 * 60 * 60 * 1000 },
    { unit: 'd', ms: 24 * 60 * 60 * 1000 },
    { unit: 'h', ms: 60 * 60 * 1000 },
    { unit: 'm', ms: 60 * 1000 },
  ];

  for (const interval of intervals) {
    const count = Math.floor(diffMs / interval.ms);
    if (count >= 1) {
      return `${count}${interval.unit} ago`;
    }
  }

  return 'just now';
};

export const formatToReadableTimestamp = (
  input: string | number | Date,
): string => {
  const date = new Date(input);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

export const getInitials = (name: string) => {
  if (!name || typeof name !== 'string') {
    return 'A';
  }

  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => word.length > 0);
  const initials = words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase());

  return initials.join('');
};
