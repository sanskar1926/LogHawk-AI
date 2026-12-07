
interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 100 100"
      className={className}
      fill="none"
    >
      <defs>
        <linearGradient id="blueGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      {/* Shield Base */}
      <path
        d="M50 5 L90 20 L90 50 C90 75 50 95 50 95 C50 95 10 75 10 50 L10 20 Z"
        fill="url(#blueGradient)"
        opacity="0.15"
        stroke="url(#blueGradient)"
        strokeWidth="3"
      />
      {/* Digital Circuits */}
      <path
        d="M50 95 L50 70 M50 70 L30 50 L10 50 M50 70 L70 50 L90 50"
        stroke="#38BDF8"
        strokeWidth="2"
        strokeOpacity="0.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="30" cy="50" r="3" fill="#2563EB" />
      <circle cx="70" cy="50" r="3" fill="#2563EB" />
      
      {/* Hawk Silhouette */}
      <path
        d="M50 25 C65 25 75 40 80 30 C75 45 60 55 50 55 C40 55 25 45 20 30 C25 40 35 25 50 25 Z"
        fill="url(#blueGradient)"
      />
      {/* Hawk Beak/Eye */}
      <path d="M50 45 L50 55 L45 50 Z" fill="#F8FAFC" />
      <circle cx="45" cy="35" r="2" fill="#09090B" />
      <circle cx="55" cy="35" r="2" fill="#09090B" />
    </svg>
  );
}
