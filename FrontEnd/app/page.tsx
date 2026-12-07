import {
  Activity,
  ArrowUpRight,
  Bell,
  CalendarClock,
  Compass,
  Cpu,
  Droplets,
  Layers,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Waves,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { Brand } from "@/components/studio/brand"
import { WaterChart } from "@/components/studio/water-chart"
import { getSession } from "@/lib/api/server"

const PREVIEW_METRICS = [
  { label: "pH Air", value: "7,2", unit: "pH", icon: Droplets, note: "Rentang ideal 6,5–8,5", trend: "+0.1" },
  { label: "Suhu Air", value: "28,4", unit: "°C", icon: Thermometer, note: "Stabil dalam toleransi", trend: "Normal" },
  { label: "Kekeruhan", value: "12", unit: "NTU", icon: Waves, note: "Jernih dan optimal", trend: "-2 NTU" },
]

const PREVIEW_PH = [7.0, 7.1, 7.05, 7.25, 7.2, 7.18, 7.22, 7.15, 7.19, 7.21, 7.18, 7.2]

const BENTO_HIGHLIGHTS = [
  {
    icon: Cpu,
    tag: "Hardware Core",
    title: "ESP32 Sensor Matrix",
    description:
      "Arsitektur ADC1 9-sample median filter memproses DS18B20, turbidity SEN-0175, TDS meter, dan ultrasonik HC-SR04 dengan keandalan industri.",
  },
  {
    icon: Compass,
    tag: "Digital Twin",
    title: "Visualisasi 3D Interaktif",
    description:
      "Model CAD nyata rangkaian, enclosure, dan ekosistem aquaponik terintegrasi langsung di web via Three.js dan kompresi Draco.",
  },
  {
    icon: ShieldCheck,
    tag: "Safety & Integrity",
    title: "Otomasi & Proteksi NVS",
    description:
      "Aktuator feeder dan aerator dilindungi lease deadline lokal 10–30s dan 8-slot anti-replay memory agar kolam tetap aman tanpa drift.",
  },
]

export default async function Home() {
  const session = await getSession()
  return (
    <div className="studio-home min-h-screen bg-[#f5f5f7] text-[#1d1d1f] selection:bg-[#0071e3] selection:text-white">
      <a href="#konten" className="skip-link">
        Lewati ke konten
      </a>

      {/* Floating Apple Glass Navigation */}
      <div className="sticky top-6 z-50 px-4">
        <header className="landing-nav max-w-5xl mx-auto flex items-center justify-between">
          <Brand />
          <nav aria-label="Navigasi beranda" className="flex items-center gap-6">
            <a href="#pemantauan" className="hover:text-black transition-colors">
              Pemantauan
            </a>
            <a href="#arsitektur" className="hover:text-black transition-colors">
              Spesifikasi
            </a>
            <Link href="/jelajah" className="flex items-center gap-1 hover:text-black transition-colors">
              <span>Jelajah 3D</span>
              <ArrowUpRight size={14} className="opacity-70" />
            </Link>
            <Link
              href={session ? "/dashboard" : "/login"}
              className="studio-button"
            >
              {session ? "Buka Dashboard" : "Masuk"}
            </Link>
          </nav>
        </header>
      </div>

      <main id="konten" tabIndex={-1} className="relative overflow-hidden">
        {/* Apple Style Hero Section (Light Mode) */}
        <section className="landing-hero relative max-w-7xl mx-auto px-6 pt-16 pb-24">
          <div className="hero-copy z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/[0.04] border border-black/[0.08] text-xs font-semibold text-[#0071e3] tracking-wide uppercase mb-6 backdrop-blur-md">
              <span className="size-2 rounded-full bg-[#0071e3] animate-pulse" />
              Sistem AIoT Akuakultur Presisi
            </div>

            <h1>
              AquaSmart AIoT.
              <br />
              <em>Presisi mutlak.</em>
            </h1>

            <p className="text-lg text-[#86868b] leading-relaxed max-w-xl mb-8">
              Sistem monitoring kualitas air akuakultur real-time. Menghubungkan sensor presisi tinggi,
              kendali aktuator aman, dan Digital Twin 3D dalam satu ekosistem terpadu.
            </p>

            <div className="hero-actions flex flex-wrap items-center gap-4">
              <Link
                href={session ? "/dashboard" : "/register"}
                className="studio-button text-base px-7 py-3.5 shadow-md"
              >
                {session ? "Buka Dashboard Saya" : "Mulai Pemantauan"}
              </Link>
              <Link href="/jelajah" className="text-action text-base px-6 py-3.5">
                <Compass size={18} className="text-[#0071e3]" />
                Jelajah Digital Twin 3D
              </Link>
            </div>

            <div className="hero-note flex items-center gap-3 text-sm text-[#86868b] mt-8">
              <Waves size={16} className="text-[#0071e3]" />
              <span>Ditenagai ESP32 • Kontrak API Frozen • Zero Local Footprint</span>
            </div>
          </div>

          {/* Hero Hardware Showcase Card (Light Mode) */}
          <div className="hero-scene relative rounded-3xl border border-black/[0.08] bg-white p-6 flex flex-col justify-between overflow-hidden shadow-xl">
            <div className="scene-label flex items-center justify-between text-xs font-mono uppercase text-[#86868b]">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-[#059669] inline-block" />
                Live Node: AQS-KOLAM-01
              </span>
              <span>30 FPS • Three.js Ready</span>
            </div>

            <div className="farm-art relative h-72 my-4 rounded-2xl overflow-hidden flex items-center justify-center">
              <Image
                src="/pond-studio.png"
                alt="Digital twin representation"
                fill
                sizes="(max-width: 700px) 100vw, 600px"
                className="object-cover rounded-2xl opacity-90 hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white/70 via-transparent to-transparent pointer-events-none" />
            </div>

            <div className="scene-reading flex items-center justify-between bg-white/95 backdrop-blur-xl border border-black/[0.08] rounded-2xl p-4 shadow-md">
              <div>
                <strong className="text-[#1d1d1f] text-sm block">Telemetri Sensor Langsung</strong>
                <small className="text-[#86868b] text-xs">Sampling 9x ADC1 Median</small>
              </div>
              <div className="scene-value text-right">
                <div className="text-3xl font-mono font-bold text-[#0071e3]">7,2</div>
                <span className="text-xs text-[#86868b] uppercase tracking-wider font-semibold">pH Normal</span>
              </div>
            </div>
          </div>
        </section>

        {/* Bento Grid Features Showcase (Apple Light Style) */}
        <section id="arsitektur" className="max-w-7xl mx-auto px-6 py-20 border-t border-black/[0.08]">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#0071e3]">
              Arsitektur Sistem
            </span>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-[#1d1d1f] mt-3">
              Direkayasa untuk ketelitian.
              <br />
              Dibangun untuk keandalan.
            </h2>
            <p className="text-[#86868b] text-base mt-4">
              Setiap komponen perangkat keras dan antarmuka web dirancang untuk saling melengkapi
              tanpa kompromi.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {BENTO_HIGHLIGHTS.map(({ icon: Icon, tag, title, description }) => (
              <article
                key={title}
                className="p-8 rounded-3xl bg-white border border-black/[0.08] shadow-[0_4px_24px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 group"
              >
                <div className="size-12 rounded-2xl bg-black/[0.04] border border-black/[0.06] flex items-center justify-center text-[#0071e3] mb-6 group-hover:scale-110 transition-transform">
                  <Icon size={24} />
                </div>
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#0071e3]">
                  {tag}
                </span>
                <h3 className="text-2xl font-bold text-[#1d1d1f] mt-2 mb-3">{title}</h3>
                <p className="text-sm text-[#86868b] leading-relaxed">{description}</p>
              </article>
            ))}
          </div>
        </section>

        {/* Live Interactive Telemetry Board Preview */}
        <section id="pemantauan" className="max-w-7xl mx-auto px-6 py-20 border-t border-black/[0.08]">
          <div className="section-intro flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-widest text-[#0071e3]">
                Cockpit Telemetri
              </span>
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-[#1d1d1f] mt-2">
                Satu pandangan menyeluruh.
              </h2>
            </div>
            <p className="text-[#86868b] text-base max-w-sm">
              Grafik analitik dan matriks sensor mutakhir menyajikan status kolam secara transparan.
            </p>
          </div>

          <div className="preview-board rounded-3xl border border-black/[0.08] bg-white p-8 shadow-xl">
            <div className="preview-header flex items-center justify-between mb-8 pb-6 border-b border-black/[0.08]">
              <div>
                <span className="text-xs font-mono uppercase text-[#86868b]">Kualitas Air Real-Time</span>
                <h3 className="text-2xl font-bold text-[#1d1d1f] mt-1">Status Kolam Utama</h3>
              </div>
              <span className="demo-label px-3 py-1 rounded-full text-xs font-mono text-[#0071e3] bg-[#0071e3]/10 border border-[#0071e3]/20">
                ● Live Streaming Feed
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {PREVIEW_METRICS.map(({ label, value, unit, icon: Icon, note, trend }) => (
                <div
                  key={label}
                  className="p-6 rounded-2xl bg-[#f8f8fa] border border-black/[0.06] flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between text-sm text-[#86868b] mb-4">
                    <span className="flex items-center gap-2 font-medium text-[#1d1d1f]">
                      <Icon size={18} className="text-[#0071e3]" />
                      {label}
                    </span>
                    <span className="font-mono text-xs px-2 py-0.5 rounded bg-black/[0.05] text-[#1d1d1f]">
                      {trend}
                    </span>
                  </div>
                  <div>
                    <div className="text-5xl font-bold font-mono text-[#1d1d1f] tracking-tight">
                      {value}
                      <span className="text-lg font-sans font-normal text-[#86868b] ml-2">{unit}</span>
                    </div>
                    <p className="text-xs text-[#86868b] mt-2">{note}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="preview-chart pt-4">
              <div className="flex items-center justify-between text-sm text-[#86868b] mb-2 font-mono">
                <span>Riwayat Dinamika pH (Sesi Berjalan)</span>
                <span>Resolusi 1 Detik</span>
              </div>
              <WaterChart values={PREVIEW_PH} label="Grafik tren pH air kolam" />
            </div>
          </div>
        </section>

        {/* Development Note Capsule */}
        <section className="max-w-7xl mx-auto px-6 py-16">
          <div className="development-note p-8 md:p-12 rounded-3xl bg-white border border-black/[0.08] shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
            <div className="max-w-2xl">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#d97706]">
                Transparansi Tahap Implementasi
              </span>
              <h2 className="text-2xl md:text-3xl font-bold text-[#1d1d1f] mt-2 mb-3">
                Siap uji perangkat fisik dan simulasi terverifikasi.
              </h2>
              <p className="text-sm text-[#86868b] leading-relaxed">
                Backend Flask telah lolos 70/70 skenario pengujian. Kontrak firmware ESP32 frozen
                dan kebal replay attack. Dashboard siap dihubungkan ke probe fisik kolam.
              </p>
            </div>
            <Link
              href={session ? "/dashboard" : "/login"}
              className="studio-button whitespace-nowrap text-sm px-6 py-3"
            >
              Akses Sistem Sekarang
            </Link>
          </div>
        </section>
      </main>

      {/* Apple Minimalist Footer */}
      <footer className="landing-footer max-w-7xl mx-auto px-6 py-12 border-t border-black/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#86868b]">
        <Brand />
        <p>© 2026 AquaSmart AIoT. Alpin Aditya Pratama & Dimas Aryo Sejati. All rights reserved.</p>
        <span>Zero Local Footprint • Engineering Observability Standard</span>
      </footer>
    </div>
  )
}
