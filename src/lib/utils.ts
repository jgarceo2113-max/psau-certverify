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

export const getInitials = (name?: string) => {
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

export function formatFileSize(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`;
}

export const toKebabCase = (str: string): string => {
  return str
    .trim() // Remove leading/trailing whitespace
    .toLowerCase() // Convert to lowercase
    .replace(/[^a-z0-9\s\-_]/g, '') // Remove special characters except spaces, dashes, underscores
    .replace(/[\s\-_]+/g, '-') // Replace spaces, dashes, underscores with single dash
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing dashes
};
