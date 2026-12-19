const INK = "#1B1A2E", RED = "#D2381F", CREAM = "#FBF6EA", PAPER = "#F2EADB", RULE = "#CFC6B0", GREEN = "#2F6B3F", GOLD = "#E2A93B";

/** Open khata ledger book with entries drawing in, a pen, and coins dropping. */
export function LedgerIllustration({ className }: { className?: string }) {
  const rows = [["Ali", "500"], ["Sana", "3,000"], ["Tariq", "5,000"], ["Nadia", "1,800"]];
  return (
    <svg viewBox="0 0 480 360" role="img" aria-label="An open ledger book with customer dues and coins" className={className}>
      <ellipse cx="240" cy="326" rx="190" ry="14" fill={INK} opacity=".12" />
      <g className="tz-float">
        <path d="M40 70 L240 92 L240 316 L40 292 Z" fill={PAPER} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M440 70 L240 92 L240 316 L440 292 Z" fill={CREAM} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M240 92 L240 316" stroke={INK} strokeWidth="3" />
        <path d="M58 108 L224 126 M58 140 L224 158 M58 172 L224 190 M58 204 L224 222 M58 236 L224 254" stroke={RULE} strokeWidth="2" />
        <path d="M256 126 L422 108 M256 158 L422 140 M256 190 L422 172 M256 222 L422 204 M256 254 L422 236" stroke={RULE} strokeWidth="2" />
        <path d="M80 100 L80 285" stroke={RED} strokeWidth="2" opacity=".5" />
        {rows.map(([n, a], i) => (
          <g key={n} className="tz-rise" style={{ animationDelay: `${0.3 + i * 0.35}s` }}>
            <text x="92" y={124 + i * 32} fontSize="15" fontWeight="700" fill={INK} fontFamily="Archivo, sans-serif" transform={`rotate(6 92 ${124 + i * 32})`}>{n}</text>
            <text x="176" y={130 + i * 32} fontSize="14" fontWeight="600" fill={RED} fontFamily="IBM Plex Mono, monospace" transform={`rotate(6 176 ${130 + i * 32})`}>{a}</text>
          </g>
        ))}
        <g className="tz-pop" style={{ animationDelay: "1.9s" }}>
          <rect x="276" y="140" width="130" height="68" fill={CREAM} stroke={RED} strokeWidth="3" transform="rotate(-4 340 174)" />
          <text x="296" y="168" fontSize="13" fontWeight="800" fill={RED} fontFamily="Archivo, sans-serif" transform="rotate(-4 340 174)">AGENT APPROVED</text>
          <text x="296" y="192" fontSize="12" fill={INK} fontFamily="IBM Plex Mono, monospace" transform="rotate(-4 340 174)">Rs 5,000 due</text>
        </g>
      </g>
      <g>
        {[[96, 30, 0], [136, 14, 0.25], [352, 22, 0.5]].map(([x, y, d]) => (
          <g key={x} className="tz-coin" style={{ animationDelay: `${2.2 + d}s` }}>
            <circle cx={x} cy={y} r="17" fill={GOLD} stroke={INK} strokeWidth="3" />
            <text x={x} y={Number(y) + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill={INK} fontFamily="Archivo, sans-serif">Rs</text>
          </g>
        ))}
      </g>
      <g transform="translate(396 232) rotate(32)"><rect width="14" height="86" rx="3" fill={INK} /><path d="M0 86 L7 104 L14 86Z" fill={RED} /></g>
      <circle cx="56" cy="330" r="0" fill={GREEN} />
    </svg>
  );
}

/** Phone with a WhatsApp-style reminder thread. */
export function PhoneChatIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 420" role="img" aria-label="A phone showing a polite reminder message and a promise to pay" className={className}>
      <rect x="20" y="10" width="200" height="400" rx="30" fill={INK} />
      <rect x="30" y="22" width="180" height="376" rx="22" fill="#ECE5DD" />
      <rect x="30" y="22" width="180" height="46" rx="22" fill="#075E54" />
      <rect x="30" y="46" width="180" height="22" fill="#075E54" />
      <circle cx="56" cy="46" r="12" fill={CREAM} /><text x="56" y="51" textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>T</text>
      <text x="76" y="44" fontSize="12" fontWeight="700" fill="#fff" fontFamily="Archivo, sans-serif">Tariq Mehmood</text>
      <text x="76" y="58" fontSize="9" fill="#cfe9e4" fontFamily="Archivo, sans-serif">online</text>
      <g className="tz-pop" style={{ animationDelay: ".4s" }}>
        <rect x="64" y="90" width="136" height="74" rx="10" fill="#DCF8C6" />
        <text x="74" y="110" fontSize="10.5" fill={INK} fontFamily="Archivo, sans-serif">Tariq sahib, udhaar ka</text>
        <text x="74" y="125" fontSize="10.5" fill={INK} fontFamily="Archivo, sans-serif">Rs 5,000 24 din se baqi</text>
        <text x="74" y="140" fontSize="10.5" fill={INK} fontFamily="Archivo, sans-serif">hai. Shukriya.</text>
        <text x="172" y="157" fontSize="8" fill="#667" fontFamily="Archivo, sans-serif">9:12 ✓✓</text>
      </g>
      <g className="tz-pop" style={{ animationDelay: "1.4s" }}>
        <rect x="40" y="184" width="108" height="40" rx="10" fill="#fff" />
        <text x="50" y="202" fontSize="10.5" fill={INK} fontFamily="Archivo, sans-serif">Friday ko de dunga</text>
        <text x="50" y="216" fontSize="10.5" fill={INK} fontFamily="Archivo, sans-serif">bhai</text>
      </g>
      <g className="tz-pop" style={{ animationDelay: "2.4s" }}>
        <rect x="52" y="244" width="148" height="56" rx="10" fill="#DCF8C6" />
        <text x="62" y="264" fontSize="10.5" fill={INK} fontFamily="Archivo, sans-serif">Theek hai. Saturday ko</text>
        <text x="62" y="279" fontSize="10.5" fill={INK} fontFamily="Archivo, sans-serif">hum check karenge.</text>
      </g>
      <g className="tz-pop" style={{ animationDelay: "3.4s" }}>
        <rect x="48" y="322" width="144" height="46" rx="10" fill={CREAM} stroke={GREEN} strokeWidth="2" />
        <text x="58" y="341" fontSize="9" fontWeight="800" fill={GREEN} fontFamily="Archivo, sans-serif">PAYMENT RECEIVED</text>
        <text x="58" y="359" fontSize="14" fontWeight="700" fill={INK} fontFamily="IBM Plex Mono, monospace">Rs 5,000</text>
      </g>
    </svg>
  );
}

/** Calm empty-state art. */
export function EmptyLedgerIllustration({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 150" role="img" aria-label="An empty ledger book" className={className}>
      <ellipse cx="110" cy="132" rx="80" ry="8" fill={INK} opacity=".1" />
      <path d="M30 30 L110 40 L110 122 L30 112Z" fill={PAPER} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M190 30 L110 40 L110 122 L190 112Z" fill={CREAM} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M44 52 L98 58 M44 68 L98 74 M44 84 L98 90 M122 58 L176 52 M122 74 L176 68 M122 90 L176 84" stroke={RULE} strokeWidth="2" />
      <circle cx="160" cy="28" r="14" fill={RED} className="tz-float" /><text x="160" y="34" textAnchor="middle" fontSize="18" fontWeight="800" fill={CREAM}>+</text>
    </svg>
  );
}
