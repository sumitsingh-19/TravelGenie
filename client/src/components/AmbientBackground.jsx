export default function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden transition-colors duration-500 bg-[#fbf9f5] dark:bg-[#0d0f12]"
    >
      {/* ========================================================
          ABSTRACT ORANGE AMBIENT RADIAL GLOWS
      ========================================================= */}
      {/* Top Right Orb */}
      <div
        className="
          absolute -top-[20%] -right-[15%] w-[800px] h-[800px] rounded-full
          bg-radial from-[#ff573d]/[0.09] via-[#ff8c42]/[0.04] to-transparent
          dark:from-[#ff573d]/[0.14] dark:via-[#ff8c42]/[0.06] dark:to-transparent
          blur-3xl transition-opacity duration-700
        "
      />

      {/* Bottom Left Orb */}
      <div
        className="
          absolute -bottom-[20%] -left-[15%] w-[750px] h-[750px] rounded-full
          bg-radial from-[#ff8c42]/[0.08] via-[#ffaa40]/[0.03] to-transparent
          dark:from-[#ff735c]/[0.10] dark:via-[#ff8c42]/[0.04] dark:to-transparent
          blur-3xl transition-opacity duration-700
        "
      />

      {/* Center Subtle Glow */}
      <div
        className="
          absolute top-[35%] left-[30%] w-[600px] h-[600px] rounded-full
          bg-radial from-[#ff573d]/[0.04] via-transparent to-transparent
          dark:from-[#ff573d]/[0.07] dark:via-transparent dark:to-transparent
          blur-3xl
        "
      />

      {/* ========================================================
          ABSTRACT ORANGE GEOMETRIC & CURVED VECTOR ELEMENTS
      ========================================================= */}
      <svg
        className="absolute inset-0 w-full h-full opacity-60 dark:opacity-30 mix-blend-multiply dark:mix-blend-screen"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="abstractOrange1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ff573d" stopOpacity="0.16" />
            <stop offset="50%" stopColor="#ff8c42" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#ffc078" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="abstractOrange2" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ff8c42" stopOpacity="0.14" />
            <stop offset="60%" stopColor="#ff573d" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#ffeedb" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Abstract Flowing Wave 1 */}
        <path
          d="M-100,200 C300,50 600,350 1000,180 C1400,10 1650,220 1800,150"
          fill="none"
          stroke="url(#abstractOrange1)"
          strokeWidth="1.5"
          strokeDasharray="8 6"
        />

        {/* Abstract Flowing Wave 2 */}
        <path
          d="M-50,600 C350,750 750,450 1150,680 C1450,850 1700,550 1850,700"
          fill="none"
          stroke="url(#abstractOrange2)"
          strokeWidth="2"
        />

        {/* Ambient Top Abstract Halo */}
        <circle
          cx="1350"
          cy="180"
          r="260"
          fill="none"
          stroke="url(#abstractOrange1)"
          strokeWidth="1"
          strokeDasharray="4 8"
        />

        {/* Ambient Bottom Abstract Halo */}
        <circle
          cx="200"
          cy="850"
          r="320"
          fill="none"
          stroke="url(#abstractOrange2)"
          strokeWidth="1"
          strokeDasharray="6 12"
        />
      </svg>
    </div>
  );
}
