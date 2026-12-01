/**
 * AI Smart Data Meter - Unit formatters for bytes, dates, and percentages
 */

export function formatBytes(bytes: number, decimals: number = 1): { value: string; unit: string; full: string } {
  if (bytes === 0) {
    return { value: '0', unit: 'MB', full: '0 MB' };
  }
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  
  const i = Math.floor(Math.log(Math.abs(bytes)) / Math.log(k));
  const clampedIndex = Math.min(Math.max(i, 0), sizes.length - 1);
  const val = (bytes / Math.pow(k, clampedIndex)).toFixed(dm);
  const unit = sizes[clampedIndex];

  return {
    value: val,
    unit: unit,
    full: `${val} ${unit}`
  };
}

export function formatBytesGb(bytes: number, decimals: number = 2): string {
  const gb = bytes / (1024 * 1024 * 1024);
  return `${gb.toFixed(decimals)} GB`;
}

export function formatBytesMb(bytes: number, decimals: number = 0): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(decimals)} MB`;
}

export function mbToBytes(mb: number): number {
  return Math.round(mb * 1024 * 1024);
}

export function gbToBytes(gb: number): number {
  return Math.round(gb * 1024 * 1024 * 1024);
}

export function formatDateString(dateStr: string, lang: 'en' | 'bn' = 'en'): string {
  try {
    const date = new Date(dateStr + 'T00:00:00');
    if (isNaN(date.getTime())) return dateStr;
    
    if (lang === 'bn') {
      return date.toLocaleDateString('bn-BD', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  } catch {
    return dateStr;
  }
}

export function formatTimeAgo(timestamp: number, lang: 'en' | 'bn' = 'en'): string {
  if (!timestamp) return lang === 'bn' ? 'কখনও হয়নি' : 'Never';
  const elapsed = Math.floor((Date.now() - timestamp) / 1000);
  
  if (elapsed < 60) {
    return lang === 'bn' ? 'এইমাত্র' : 'Just now';
  } else if (elapsed < 3600) {
    const mins = Math.floor(elapsed / 60);
    return lang === 'bn' ? `${mins} মিনিট আগে` : `${mins}m ago`;
  } else if (elapsed < 86400) {
    const hours = Math.floor(elapsed / 3600);
    return lang === 'bn' ? `${hours} ঘণ্টা আগে` : `${hours}h ago`;
  } else {
    const days = Math.floor(elapsed / 86400);
    return lang === 'bn' ? `${days} দিন আগে` : `${days}d ago`;
  }
}
