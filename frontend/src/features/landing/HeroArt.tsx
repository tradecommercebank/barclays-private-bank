/** Original inline illustration: a ledger card over a city skyline. */
export function HeroArt() {
  return (
    <svg className="lp-hero-svg" viewBox="0 0 520 440" role="img" aria-label="Illustration of an account statement card above a city skyline">
      <defs>
        <linearGradient id="ha-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2f9c" /><stop offset="1" stopColor="#010f74" />
        </linearGradient>
      </defs>
      <rect width="520" height="440" rx="20" fill="url(#ha-sky)" />
      <circle cx="420" cy="90" r="46" fill="#a08a5c" opacity="0.85" />
      <circle cx="420" cy="90" r="74" fill="none" stroke="#a08a5c" opacity="0.35" />
      <g fill="#0a1c8c">
        <path d="M0 440V300h48v-40h40v70h30V230h56v90h26v-50h44v170z" />
        <path d="M270 440V290h38v-70l26-22 26 22v110h34v-60h52v40h30v-30h44v160z" />
      </g>
      <g fill="#a08a5c" opacity="0.6">
        <path d="M130 248h8v10h-8zM150 248h8v10h-8zM130 270h8v10h-8zM324 236h8v10h-8zM340 258h8v10h-8zM406 286h8v10h-8zM426 286h8v10h-8z" />
      </g>
      <g transform="translate(60 120)">
        <rect width="300" height="220" rx="16" fill="#fff" />
        <text x="24" y="38" fontSize="12" letterSpacing="2" fill="#6b7580">AVAILABLE BALANCE</text>
        <text x="24" y="74" fontSize="30" fontWeight="700" fill="#010f74">BDT 250,000.00</text>
        <path d="M24 130L68 118 112 124 156 104 200 110 244 92 276 96" fill="none" stroke="#006de3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M24 154h252" stroke="#e2e8ef" />
        <text x="24" y="178" fontSize="13" fill="#40484f">Transfer received</text>
        <text x="276" y="178" fontSize="13" textAnchor="end" fill="#07747e" fontWeight="700">+ 250,000.00</text>
        <text x="24" y="202" fontSize="11" fill="#8a94a0">Illustrative figures</text>
      </g>
      <g transform="translate(322 300)">
        <rect width="150" height="66" rx="14" fill="#006de3" />
        <circle cx="34" cy="33" r="16" fill="#fff" />
        <path d="M27 33l5 5 9-10" fill="none" stroke="#006de3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <text x="60" y="30" fontSize="13" fontWeight="700" fill="#fff">Settled</text>
        <text x="60" y="47" fontSize="11" fill="#dbe9fb">Double-entry</text>
      </g>
    </svg>
  );
}
