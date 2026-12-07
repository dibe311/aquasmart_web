import { ArrowLeft, Compass } from "lucide-react"
import Link from "next/link"
import { Brand } from "@/components/studio/brand"
import { Walkthrough } from "@/components/walkthrough/walkthrough"
import "./walkthrough.css"

export const metadata = {
  title: "Jelajah 3D Digital Twin | AquaSmart",
  description:
    "Jelajahi model CAD nyata AquaSmart: aquaponik lele & selada, susunan komponen rangkaian, dan desain enclosure casing.",
}

export default function ExplorePage() {
  return (
    <div className="explore-page min-h-screen bg-[#f5f5f7] text-[#1d1d1f]">
      <a className="skip-link" href="#konten">
        Lewati ke konten
      </a>

      <div className="sticky top-6 z-50 px-4">
        <header className="explore-nav max-w-6xl mx-auto flex items-center justify-between bg-white/80 backdrop-blur-2xl border border-black/[0.08] rounded-full px-6 py-3 shadow-md">
          <Brand />
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black/[0.05] hover:bg-black/[0.08] text-[#1d1d1f] text-xs font-semibold backdrop-blur-md transition-all"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Kembali ke Dashboard</span>
          </Link>
        </header>
      </div>

      <main id="konten" tabIndex={-1} className="explore-main max-w-6xl mx-auto px-6 py-12">
        <div className="explore-heading flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/[0.04] border border-black/[0.08] text-xs font-semibold text-[#0071e3] tracking-wider uppercase mb-3">
              <Compass size={14} />
              <span>Digital Twin CAD Visualizer</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-[#1d1d1f] mt-1">
              Lihat lebih dekat.
              <br />
              <span className="bg-gradient-to-r from-[#0071e3] to-[#059669] text-transparent bg-clip-text">
                Pahami setiap sambungan.
              </span>
            </h1>
          </div>
          <p className="text-sm text-[#86868b] max-w-md leading-relaxed">
            Eksplorasi interaktif model Three.js: animasikan lele dalam wadah akuarium, pelajari
            19 titik wiring pinout mikrokontroler, dan periksa casing enclosure terurai.
          </p>
        </div>

        <Walkthrough />
      </main>

      <footer className="explore-footer max-w-6xl mx-auto px-6 py-8 border-t border-black/[0.08] text-xs font-mono text-[#86868b] text-center">
        Model 3D GLB & Draco Decoded • Blender Asset Suite AquaSmart 2026 • Zero Local Footprint
      </footer>
    </div>
  )
}
