import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ChevronDown, Film, ShieldCheck, Sparkles, Ticket } from 'lucide-react';
import { useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogo } from '../components/BrandLogo';
import { Footer } from '../components/Footer';
import { useAuth } from '../context/AuthContext';

gsap.registerPlugin(ScrollTrigger);

const REEL_LAYERS = [
  {
    id: 'layer-1',
    zStart: -150,
    zEnd: 950,
    rotStart: { x: 14, y: -12, z: -8 },
    rotEnd: { x: 4, y: 8, z: 22 },
    frames: [
      {
        label: 'CONCERTS',
        img: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=700&q=80',
      },
      {
        label: 'STADIUMS',
        img: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=700&q=80',
      },
    ],
  },
  {
    id: 'layer-2',
    zStart: -650,
    zEnd: 900,
    rotStart: { x: -16, y: 18, z: 12 },
    rotEnd: { x: 6, y: -10, z: -18 },
    frames: [
      {
        label: 'THEATRE',
        img: 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=700&q=80',
      },
      {
        label: 'FESTIVALS',
        img: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=700&q=80',
      },
    ],
  },
  {
    id: 'layer-3',
    zStart: -1200,
    zEnd: 850,
    rotStart: { x: 18, y: 14, z: -14 },
    rotEnd: { x: -8, y: -12, z: 26 },
    frames: [
      {
        label: 'CONFERENCES',
        img: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=700&q=80',
      },
      {
        label: 'LIVE MUSIC',
        img: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=700&q=80',
      },
    ],
  },
  {
    id: 'layer-4',
    zStart: -1750,
    zEnd: 800,
    rotStart: { x: -12, y: -20, z: 16 },
    rotEnd: { x: 10, y: 14, z: -22 },
    frames: [
      {
        label: 'SPORTS',
        img: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=700&q=80',
      },
      {
        label: 'ARENAS',
        img: 'https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&w=700&q=80',
      },
    ],
  },
];

function SprocketStrip() {
  return (
    <div className="flex justify-between gap-2 px-2 py-1.5 bg-[#090909]">
      {Array.from({ length: 14 }).map((_, idx) => (
        <span
          key={idx}
          className="h-2 w-2.5 rounded-[2px] bg-[#1C1C1C] border border-[#2C2C2C]"
        />
      ))}
    </div>
  );
}

export function LandingPage() {
  const { isAuthenticated } = useAuth();

  const tunnelRef = useRef(null);
  const layerRefs = useRef([]);
  const heroTextRef = useRef(null);
  const featuresRevealRef = useRef(null);

  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced || !tunnelRef.current) return undefined;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: tunnelRef.current,
          start: 'top top',
          end: '+=280%',
          pin: true,
          scrub: 1.1,
          anticipatePin: 1,
        },
      });

      // Fade out intro headline as camera enters the tunnel
      tl.to(
        heroTextRef.current,
        {
          scale: 1.15,
          opacity: 0,
          duration: 0.45,
          ease: 'power2.in',
        },
        0
      );

      // Fly through each 3D rolled film-reel layer
      REEL_LAYERS.forEach((layer, index) => {
        const el = layerRefs.current[index];
        if (!el) return;

        tl.fromTo(
          el,
          {
            z: layer.zStart,
            rotateX: layer.rotStart.x,
            rotateY: layer.rotStart.y,
            rotateZ: layer.rotStart.z,
            opacity: 0.85,
          },
          {
            z: layer.zEnd,
            rotateX: layer.rotEnd.x,
            rotateY: layer.rotEnd.y,
            rotateZ: layer.rotEnd.z,
            opacity: 0,
            duration: 1.2,
            ease: 'power1.inOut',
          },
          index * 0.28
        );
      });

      // Reveal the KATA Features Showcase as camera exits the tunnel
      tl.fromTo(
        featuresRevealRef.current,
        {
          opacity: 0,
          scale: 0.9,
          y: 30,
          pointerEvents: 'none',
        },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          pointerEvents: 'auto',
          duration: 0.8,
          ease: 'power2.out',
        },
        1.35
      );
    }, tunnelRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="min-h-screen bg-[#080808] text-[#F5F5F5] overflow-x-hidden">
      {/* Minimal Floating Header */}
      <header className="fixed top-4 left-0 right-0 z-50 mx-auto max-w-[1400px] px-4 sm:px-6">
        <div className="flex h-16 items-center justify-between rounded-2xl border border-white/10 bg-[rgba(12,12,12,0.75)] px-5 backdrop-blur-xl">
          <Link to="/" aria-label="KATA home">
            <BrandLogo />
          </Link>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                to="/discover"
                className="inline-flex items-center gap-2 rounded-xl bg-[#F5F5F5] px-4 py-2 text-sm font-semibold text-[#080808] hover:bg-[#E5E5E5] transition-colors"
              >
                Explore Events
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-medium text-[#929292] hover:text-[#F5F5F5] transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-[#F5F5F5] px-4 py-2 text-sm font-semibold text-[#080808] hover:bg-[#E5E5E5] transition-colors"
                >
                  Create account
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 3D Multi-Layer Rolled Film Tunnel */}
      <section
        ref={tunnelRef}
        className="relative h-screen w-full overflow-hidden bg-[#080808]"
        style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}
      >
        {/* Dramatic Cinema Lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(220,38,38,0.14)_0%,rgba(8,8,8,0.92)_65%,#080808_100%)]"
        />

        {/* 3D Film Reel Tunnel Layers */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {REEL_LAYERS.map((layer, idx) => (
            <div
              key={layer.id}
              ref={(el) => {
                layerRefs.current[idx] = el;
              }}
              className="absolute w-[92vw] max-w-[920px] rounded-[28px] border border-[#292929] bg-[#0B0B0B]/90 shadow-2xl shadow-black/90"
              style={{ transformStyle: 'preserve-3d' }}
            >
              <SprocketStrip />
              <div className="grid grid-cols-2 gap-6 px-6 py-4">
                {layer.frames.map((frame, fIdx) => (
                  <div
                    key={fIdx}
                    className="relative aspect-[16/10] overflow-hidden rounded-sm border border-[#262626] bg-[#141414]"
                  >
                    <img
                      src={frame.img}
                      alt={frame.label}
                      className="h-full w-full object-cover opacity-80"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <span className="absolute bottom-2 left-3 text-[10px] font-bold tracking-[0.2em] text-red-400">
                      {frame.label}
                    </span>
                  </div>
                ))}
              </div>
              <SprocketStrip />
            </div>
          ))}
        </div>

        {/* Initial Opening Branding */}
        <div
          ref={heroTextRef}
          className="relative z-20 flex h-full flex-col items-center justify-center px-4 text-center pointer-events-none"
        >
          <span className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-black/60 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-red-400 backdrop-blur-md">
            <Film className="h-3.5 w-3.5" />
            KATA Cinema &amp; Live Events
          </span>
          <h1 className="mt-5 text-4xl font-bold tracking-tight text-[#F5F5F5] sm:text-6xl max-w-3xl leading-[1.05]">
            Every moment deserves a front-row seat.
          </h1>
          <div className="mt-8 flex items-center gap-2 text-xs uppercase tracking-widest text-[#929292]">
            <ChevronDown className="h-4 w-4 animate-bounce text-red-400" />
            <span>Scroll to enter the tunnel</span>
          </div>
        </div>

        {/* KATA Features Showcase Revealed at Tunnel Exit */}
        <div
          ref={featuresRevealRef}
          className="absolute inset-0 z-30 flex items-center justify-center px-4 opacity-0 pointer-events-none"
        >
          <div className="mx-auto max-w-5xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-red-400">
              About KATA
            </p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight text-[#F5F5F5] sm:text-5xl">
              Every Seat. Every Stage. Zero Friction.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm sm:text-base text-[#929292] leading-relaxed">
              Discover India&apos;s premier concerts, stadium sports, theatre
              performances, and tech conferences. Pick your exact seat, lock it
              with a 10-minute hold, apply coupons or bank offers, and download
              your printable pass.
            </p>

            <div className="mt-10 grid gap-5 sm:grid-cols-3 text-left">
              <div className="rounded-2xl border border-[#292929] bg-[#111111]/90 p-6 backdrop-blur-md">
                <Sparkles className="h-5 w-5 text-red-400" />
                <h3 className="mt-4 text-lg font-bold text-[#F5F5F5]">
                  Interactive Venue Maps
                </h3>
                <p className="mt-2 text-sm text-[#929292]">
                  Circular stadium stands with Upper &amp; Lower tiers for
                  concerts &amp; sports, plus dense auditorium rows for theatre
                  &amp; conferences.
                </p>
              </div>
              <div className="rounded-2xl border border-[#292929] bg-[#111111]/90 p-6 backdrop-blur-md">
                <ShieldCheck className="h-5 w-5 text-red-400" />
                <h3 className="mt-4 text-lg font-bold text-[#F5F5F5]">
                  10-Minute Seat Holds
                </h3>
                <p className="mt-2 text-sm text-[#929292]">
                  PostgreSQL row-level locking prevents double-booking while you
                  review your cart, apply coupons, and check out.
                </p>
              </div>
              <div className="rounded-2xl border border-[#292929] bg-[#111111]/90 p-6 backdrop-blur-md">
                <Ticket className="h-5 w-5 text-red-400" />
                <h3 className="mt-4 text-lg font-bold text-[#F5F5F5]">
                  Instant Digital Passes
                </h3>
                <p className="mt-2 text-sm text-[#929292]">
                  Transparent INR pricing with GST breakdown, UPI QR, bank card
                  offers, and printable PDF tickets.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
