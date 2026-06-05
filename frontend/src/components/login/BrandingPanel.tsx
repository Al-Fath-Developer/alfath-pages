import Image from 'next/image';

import QuoteCard from './QuoteCard';

export default function BrandingPanel() {
  return (
    <aside className="hidden lg:flex relative bg-ink text-white p-12 xl:p-16 flex-col w-2/5 overflow-hidden">

      {/* Background AL-FATH logo — pushed to right edge, nempel ke kolom kanan */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        <div
          className="absolute inset-y-0 w-[120%]"
          style={{
            backgroundImage: 'url(/AL-FATH.png)',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right center',
            opacity: 0.08,
            left: '-20%',
          }}
        />
      </div>

      {/* Gradient fade — kiri gelap ke kanan transparan menuju logo */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none"
        style={{
          background: 'linear-gradient(to right, rgba(26, 0, 5, 1) 0%, rgba(26, 0, 5, 0.4) 60%, rgba(26, 0, 5, 0.05) 100%)',
        }}
      />

      {/* Subtle masjid silhouette top decoration */}
      <div
        aria-hidden="true"
        className="absolute -top-12 left-0 right-0 h-24 pointer-events-none opacity-20 z-10"
        style={{
          backgroundImage: 'url(/masjid.svg)',
          backgroundSize: 'auto 100%',
          backgroundRepeat: 'repeat-x',
          backgroundPosition: 'bottom left',
        }}
      />

      {/* Top: logo + brand */}
      <div className="relative z-10">
        <div className="relative w-24 h-24 mb-8">
          <Image
            src="/AL-FATH.png"
            alt="LDK AL-FATH logo"
            fill
            className="object-contain drop-shadow-[0_0_24px_rgba(255,255,255,0.15)]"
            priority
          />
        </div>

        <h1 className="font-bold text-4xl xl:text-5xl text-white mb-3 tracking-tight leading-none">
          LDK AL-FATH
        </h1>
        <p className="text-sm text-white/70 italic">
          Lebih Dekat, Lebih Bersahabat.
        </p>
      </div>

      {/* Spacer */}
      <div className="flex-1 min-h-12" />

      {/* Quote */}
      <div className="relative z-10">
        <QuoteCard />
      </div>
    </aside>
  );
}
