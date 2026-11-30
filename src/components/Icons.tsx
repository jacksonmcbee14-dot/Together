type P = { size?: number; className?: string; filled?: boolean };

const base = (size: number) => ({ width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });

export const HeartIcon = ({ size = 24, className, filled = true }: P) => (
  <svg {...base(size)} className={className} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 20.5s-7.5-4.4-9.3-9.2C1.4 7.8 3.6 4.5 7 4.5c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 5.6 3.3 4.3 6.8-1.8 4.8-9.3 9.2-9.3 9.2z" />
  </svg>
);
export const FlameIcon = ({ size = 24, className, filled = true }: P) => (
  <svg {...base(size)} className={className} fill={filled ? 'currentColor' : 'none'}>
    <path d="M12 2.5c.6 3.2 2.6 5 4.3 6.9 1.6 1.8 2.7 3.6 2.7 6.1 0 3.9-3.1 6.5-7 6.5s-7-2.6-7-6.5c0-2.3 1-4.1 2.6-5.5.2 1.6 1 2.8 2.3 3.3-.6-3.9.7-7.8 2.1-10.8z" />
  </svg>
);
export const CheckIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={3}><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
);
export const PlusIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.6}><path d="M12 5v14M5 12h14" /></svg>
);
export const HomeIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><path d="M3.5 10.5L12 3.5l8.5 7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z" /></svg>
);
export const ListIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><path d="M9 6h11M9 12h11M9 18h11" /><path d="M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" /></svg>
);
export const CartIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><path d="M3 4h2.5l2.2 11h10.6l2-8H6.3" /><circle cx="9" cy="19.5" r="1.3" /><circle cx="17" cy="19.5" r="1.3" /></svg>
);
export const TrophyIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 21h8M9.5 18h5" /></svg>
);
export const GearIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></svg>
);
export const XIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const TrashIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>
);
export const EditIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 20h4L19 9l-4-4L4 16z" /></svg>
);
export const StarIcon = ({ size = 22, className, filled }: P) => (
  <svg {...base(size)} className={className} fill={filled ? 'currentColor' : 'none'}><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z" /></svg>
);
export const SearchIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
);
export const ClockIcon = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></svg>
);
export const ChevronIcon = ({ size = 20, className }: P) => (
  <svg {...base(size)} className={className}><path d="M15 5l-7 7 7 7" /></svg>
);
export const SnowIcon = ({ size = 16, className }: P) => (
  <svg {...base(size)} className={className}><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2" /></svg>
);
export const SparkIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className} fill="currentColor" stroke="none"><path d="M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z" /></svg>
);
export const MinusIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className} strokeWidth={2.6}><path d="M5 12h14" /></svg>
);
export const MealIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 1.5-3 4-3 7h3v11" /></svg>
);
export const GiftIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7c-2-4-6-4-6-1.5S10 7 12 7zm0 0c2-4 6-4 6-1.5S14 7 12 7z" /></svg>
);
export const CalendarIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4M7.5 14h2M11 14h2M14.5 14h2M7.5 17h2M11 17h2" /></svg>
);
export const ArrowIcon = ({ size = 18, className }: P) => (
  <svg {...base(size)} className={className}><path d="M9 5l7 7-7 7" /></svg>
);
export const CameraIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 8h3l2-2.5h6L17 8h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
);
export const BookIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><path d="M4 5.5C6.5 4.5 9.5 4.5 12 6c2.5-1.5 5.5-1.5 8-.5V19c-2.5-1-5.5-1-8 .5-2.5-1.5-5.5-1.5-8-.5z" /><path d="M12 6v13.5" /></svg>
);
export const PinIcon = ({ size = 18, className, filled }: P) => (
  <svg {...base(size)} className={className} fill={filled ? 'currentColor' : 'none'}><path d="M9 3h6l-1 6 4 4H6l4-4zM12 13v8" /></svg>
);
export const MoreIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="5" cy="12" r="1.6" fill="currentColor" /><circle cx="12" cy="12" r="1.6" fill="currentColor" /><circle cx="19" cy="12" r="1.6" fill="currentColor" /></svg>
);
export const SunIcon = ({ size = 24, className }: P) => (
  <svg {...base(size)} className={className}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></svg>
);
export const NoteIcon = ({ size = 22, className }: P) => (
  <svg {...base(size)} className={className}><path d="M5 4h14v12l-4 4H5z" /><path d="M15 20v-4h4M8 9h8M8 13h5" /></svg>
);
