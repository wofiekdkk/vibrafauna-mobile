import { RiskLevel } from '@/types';

export function formatRelativeTime(isoString: string): string {
  const date = new Date(isoString);
  const now = new Date();
  const diffSeconds = Math.max(0, Math.floor((now.getTime() - date.getTime()) / 1000));

  if (diffSeconds < 45) return 'Just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}

export function formatClockTime(isoString: string): string {
  const date = new Date(isoString);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  const seconds = date.getSeconds().toString().padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

export function formatRiskLabel(level: RiskLevel): string {
  switch (level) {
    case 'critical':
      return 'CRITICAL RISK';
    case 'high':
      return 'HIGH RISK';
    case 'elevated':
      return 'ELEVATED';
    case 'moderate':
      return 'MODERATE';
    case 'low':
    default:
      return 'LOW RISK';
  }
}

export function formatRatio(online: number, total: number): string {
  return `${online} / ${total}`;
}

export function calculatePercentage(part: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((part / total) * 100);
}