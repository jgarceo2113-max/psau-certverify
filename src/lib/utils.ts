import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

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
