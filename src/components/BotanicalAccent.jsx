export function BotanicalCorner({ className = '', position = 'top-right' }) {
  return (
    <svg
      className={`botanical-svg botanical-svg--${position} ${className}`}
      viewBox="0 0 280 280"
      fill="none"
      aria-hidden="true"
    >
      {/* Delicate palm frond & coastal leaf linework */}
      <path
        d="M270 10C215 36 168 84 128 150C106 186 88 228 76 268"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
        opacity="0.32"
      />
      <path
        d="M236 28C204 22 172 32 146 52M216 54C182 44 148 54 118 82M194 84C158 74 120 88 92 120M170 116C136 108 100 124 72 158M148 148C118 142 86 160 58 196"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.25"
      />
      <path
        d="M236 28C248 58 244 92 224 120M216 54C226 88 218 122 194 150M194 84C202 118 190 152 166 180M170 116C174 148 160 180 134 206"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.22"
      />
      {/* Subtle botanical leaf silhouettes */}
      <path
        d="M262 18C234 10 202 22 190 48C216 52 246 42 262 18Z"
        fill="currentColor"
        opacity="0.06"
      />
      <path
        d="M174 124C144 116 112 132 100 158C128 162 158 148 174 124Z"
        fill="currentColor"
        opacity="0.05"
      />
    </svg>
  );
}

export function BotanicalDivider() {
  return (
    <div className="botanical-divider" aria-hidden="true">
      <span className="botanical-divider__line" />
      <svg width="26" height="18" viewBox="0 0 26 18" fill="none">
        <path
          d="M13 16V2M13 9C10 6 6 5 2 6C5 9 9 10 13 9ZM13 9C16 6 20 5 24 6C21 9 17 10 13 9Z"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="botanical-divider__line" />
    </div>
  );
}

