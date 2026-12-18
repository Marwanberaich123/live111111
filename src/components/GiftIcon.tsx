import type { GiftId } from '../data/gifts';

interface GiftIconProps {
  id: GiftId;
  className?: string;
}

export function GiftIcon({ id, className = 'w-6 h-6' }: GiftIconProps) {
  switch (id) {
    case 'rose':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path d="M16 17v12" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M16 23c3.5 0 6-2 6-5-3 0-5.2 1.8-6 5Z" fill="#22C55E" />
          <path d="M16 25c-3.5 0-6-2-6-5 3 0 5.2 1.8 6 5Z" fill="#16A34A" />
          <circle cx="16" cy="11" r="6.5" fill="#F43F5E" />
          <path d="M13 10.5c1.5-2 4.5-2 6 0-1 2.4-4 3-5.2 1.5" stroke="#FFE4E6" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M16 26.5s-9.5-5.6-9.5-13.2A5.5 5.5 0 0 1 16 9.6a5.5 5.5 0 0 1 9.5 3.7c0 7.6-9.5 13.2-9.5 13.2Z"
            fill="#EC4899"
            stroke="#FBCFE8"
            strokeWidth="1.4"
          />
          <path d="M11.5 12.2a2.5 2.5 0 0 1 2.3-1.4" stroke="#FFF1F2" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'doughnut':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="10.5" fill="#D97706" />
          <path
            d="M5.7 14.5C6.5 9.2 10.8 5.5 16 5.5s9.5 3.7 10.3 9c-1.8 1.8-3.8 1-5 0s-3.3 1.4-5.3 1.4-3.7-2.4-5.3-1.4-3.3 1.8-5 0Z"
            fill="#F472B6"
          />
          <circle cx="16" cy="16" r="3.6" fill="#0F172A" />
          <circle cx="12" cy="10" r="1.1" fill="#FDE047" />
          <circle cx="20" cy="10.5" r="1.1" fill="#38BDF8" />
          <circle cx="16.5" cy="8.5" r="1" fill="#FFFFFF" />
        </svg>
      );
    case 'crown':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M5 23 7.5 10l6 5.5L16 8l2.5 7.5 6-5.5L27 23H5Z"
            fill="#FACC15"
            stroke="#FEF08A"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <rect x="6" y="24" width="20" height="3" rx="1.5" fill="#CA8A04" />
          <circle cx="16" cy="18.5" r="1.6" fill="#DC2626" />
        </svg>
      );
    case 'car':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M4 20.5v-3.2c0-.9.5-1.7 1.3-2L9 13.5l3.2-4.2c.6-.8 1.5-1.3 2.5-1.3h6.1c1 0 1.9.5 2.5 1.3l2.7 3.7 1.2.4c1.1.4 1.8 1.4 1.8 2.6v4.5H4Z"
            fill="#38BDF8"
            stroke="#BAE6FD"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path d="M12.2 13h8.8l-1.9-2.7H14l-1.8 2.7Z" fill="#0C4A6E" />
          <circle cx="9.5" cy="21" r="3" fill="#0F172A" stroke="#E2E8F0" strokeWidth="1.4" />
          <circle cx="22.5" cy="21" r="3" fill="#0F172A" stroke="#E2E8F0" strokeWidth="1.4" />
          <path d="M2 16.5h2.5" stroke="#FBBF24" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'lion':
      return (
        <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
          <path
            d="M16 4l2.7 2.4 3.5-.4 1.2 3.3 3.2 1.6-.6 3.5 2 2.9-2.2 2.7.2 3.6-3.3 1.3-1.5 3.2-3.5-.7-2.7 2.4-2.7-2.4-3.5.7-1.5-3.2-3.3-1.3.2-3.6-2.2-2.7 2-2.9-.6-3.5 3.2-1.6 1.2-3.3 3.5.4L16 4Z"
            fill="#D97706"
          />
          <circle cx="16" cy="16.2" r="7.2" fill="#FDE047" />
          <circle cx="13.4" cy="15" r="1.2" fill="#1E293B" />
          <circle cx="18.6" cy="15" r="1.2" fill="#1E293B" />
          <path d="M14.5 18.2h3l-1.5 1.8-1.5-1.8Z" fill="#B45309" />
          <path d="M16 20v1.5" stroke="#78350F" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
  }
}
