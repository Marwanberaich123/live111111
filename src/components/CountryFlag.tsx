import type { CountryDef } from '../data/countries';

interface CountryFlagProps {
  country: CountryDef;
  className?: string;
}

export function CountryFlag({ country, className = 'w-8 h-6 rounded-[4px]' }: CountryFlagProps) {
  const renderArtwork = () => {
    switch (country.id) {
      case 'ma':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="60" fill="#C1272D" />
            <path
              d="M45 14 L49.3 27.3 H63.3 L52 35.5 L56.3 48.8 L45 40.6 L33.7 48.8 L38 35.5 L26.7 27.3 H40.7 Z"
              fill="none"
              stroke="#006233"
              strokeWidth="3.2"
              strokeLinejoin="miter"
            />
          </svg>
        );
      case 'dz':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="45" height="60" fill="#006233" />
            <rect x="45" width="45" height="60" fill="#FFFFFF" />
            <circle cx="45" cy="30" r="15" fill="#D21034" />
            <circle cx="49" cy="30" r="12" fill="#FFFFFF" />
            <polygon
              points="53,30 47.4,31.8 47.4,37.7 44,32.9 38.4,34.7 41.8,30 38.4,25.3 44,27.1 47.4,22.3 47.4,28.2"
              fill="#D21034"
              transform="rotate(-18 48 30) translate(4 -1)"
            />
          </svg>
        );
      case 'eg':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="20" fill="#CE1126" />
            <rect y="20" width="90" height="20" fill="#FFFFFF" />
            <rect y="40" width="90" height="20" fill="#111827" />
            <path
              d="M45 23 L48 26 L53 26 L51 32 L49 31 L48 37 L42 37 L41 31 L39 32 L37 26 L42 26 Z"
              fill="#C09300"
            />
          </svg>
        );
      case 'tn':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="60" fill="#E70013" />
            <circle cx="45" cy="30" r="15" fill="#FFFFFF" />
            <circle cx="45" cy="30" r="11" fill="#E70013" />
            <circle cx="47.5" cy="30" r="9" fill="#FFFFFF" />
            <polygon
              points="51,30 46.7,31.4 46.7,35.9 44,32.3 39.7,33.7 42.4,30 39.7,26.3 44,27.7 46.7,24.1 46.7,28.6"
              fill="#E70013"
              transform="translate(2.5 0)"
            />
          </svg>
        );
      case 'sa':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="60" fill="#006C35" />
            {/* Stylized decorative calligraphic motif + saber representing the Saudi flag */}
            <path
              d="M22 25 H68 M26 20 H34 M40 20 H50 M56 20 H64 M30 30 H60"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path d="M26 42 H62" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M58 39 L63 42 L58 45" fill="#FFFFFF" />
            <circle cx="24" cy="42" r="2.2" fill="#FFFFFF" />
          </svg>
        );
      case 'iq':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="20" fill="#CE1126" />
            <rect y="20" width="90" height="20" fill="#FFFFFF" />
            <rect y="40" width="90" height="20" fill="#111827" />
            <text
              x="45"
              y="35"
              textAnchor="middle"
              fill="#007A3D"
              fontSize="11.5"
              fontWeight="700"
              fontFamily="Cairo, sans-serif"
            >
              الله أكبر
            </text>
          </svg>
        );
      case 'ae':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect x="22" width="68" height="20" fill="#00732F" />
            <rect x="22" y="20" width="68" height="20" fill="#FFFFFF" />
            <rect x="22" y="40" width="68" height="20" fill="#111827" />
            <rect width="22" height="60" fill="#FF0000" />
          </svg>
        );
      case 'jo':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="20" fill="#111827" />
            <rect y="20" width="90" height="20" fill="#FFFFFF" />
            <rect y="40" width="90" height="20" fill="#007A3D" />
            <polygon points="0,0 44,30 0,60" fill="#CE1126" />
            <circle cx="15" cy="30" r="4.2" fill="#FFFFFF" />
          </svg>
        );
      case 'ps':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="20" fill="#111827" />
            <rect y="20" width="90" height="20" fill="#FFFFFF" />
            <rect y="40" width="90" height="20" fill="#007A3D" />
            <polygon points="0,0 38,30 0,60" fill="#EE2A35" />
          </svg>
        );
      case 'qa':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="60" fill="#8A1538" />
            <polygon
              points="0,0 26,0 34,3.3 26,6.7 34,10 26,13.3 34,16.7 26,20 34,23.3 26,26.7 34,30 26,33.3 34,36.7 26,40 34,43.3 26,46.7 34,50 26,53.3 34,56.7 26,60 0,60"
              fill="#FFFFFF"
            />
          </svg>
        );
      case 'kw':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="20" fill="#007A3D" />
            <rect y="20" width="90" height="20" fill="#FFFFFF" />
            <rect y="40" width="90" height="20" fill="#CE1126" />
            <polygon points="0,0 24,20 24,40 0,60" fill="#111827" />
          </svg>
        );
      case 'sy':
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="20" fill="#007A3D" />
            <rect y="20" width="90" height="20" fill="#FFFFFF" />
            <rect y="40" width="90" height="20" fill="#111827" />
            <circle cx="29" cy="30" r="4" fill="#CE1126" />
            <circle cx="45" cy="30" r="4" fill="#CE1126" />
            <circle cx="61" cy="30" r="4" fill="#CE1126" />
          </svg>
        );
      default:
        return (
          <svg viewBox="0 0 90 60" className="w-full h-full object-cover" aria-hidden="true">
            <rect width="90" height="60" fill={country.primaryColor} />
            <rect y="22" width="90" height="16" fill={country.secondaryColor} />
            <text
              x="45"
              y="35"
              textAnchor="middle"
              fill={country.primaryColor}
              fontSize="16"
              fontWeight="700"
              fontFamily="Changa, sans-serif"
            >
              {country.code.slice(0, 2)}
            </text>
          </svg>
        );
    }
  };

  return (
    <span
      className={`inline-flex overflow-hidden shrink-0 ring-1 ring-white/20 shadow-sm bg-slate-900 ${className}`}
      role="img"
      aria-label={`علم ${country.name}`}
    >
      {renderArtwork()}
    </span>
  );
}
