"use client"

import { useState, useCallback } from "react"
import { Plane, RefreshCw, ExternalLink, Github } from "lucide-react"
import { cn } from "@/lib/utils"
import { isValidICAO } from "@/lib/utils"
import { WxCard } from "@/components/wx-card"
import { BriefingOutput } from "@/components/briefing-output"
import { SigmetStrip } from "@/components/sigmet-strip"
import type { WeatherBundle, BriefingRequest } from "@/types/aviation"

export default function Home() {
  const [departure, setDeparture] = useState("")
  const [destination, setDestination] = useState("")
  const [altitude, setAltitude] = useState("")
  const [aircraftType, setAircraftType] = useState("")

  const [wx, setWx] = useState<WeatherBundle | null>(null)
  const [briefing, setBriefing] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const requestBriefing = useCallback(async () => {
    const dep = departure.trim().toUpperCase()
    const dest = destination.trim().toUpperCase() || undefined

    if (!dep || !isValidICAO(dep)) {
      setError("Enter a valid 4-letter ICAO code (e.g. KLAF, KORD, KJFK)")
      return
    }
    if (dest && !isValidICAO(dest)) {
      setError("Destination must be a valid 4-letter ICAO code")
      return
    }

    setError(null)
    setIsLoading(true)
    setIsStreaming(false)
    setBriefing("")
    setWx(null)

    const body: BriefingRequest = {
      departure: dep,
      destination: dest,
      altitude: altitude ? parseInt(altitude) : undefined,
      aircraftType: aircraftType || undefined,
    }

    try {
      const res = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err.error || "Request failed")
      }

      if (!res.body) throw new Error("No response body")

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ""

      setIsLoading(false)
      setIsStreaming(true)

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split("\n")
        buffer = lines.pop() ?? ""

        for (const line of lines) {
          if (!line.trim()) continue
          try {
            const msg = JSON.parse(line)
            if (msg.type === "wx_data") {
              setWx(msg.data as WeatherBundle)
            } else if (msg.type === "text") {
              setBriefing((prev) => prev + msg.text)
            }
          } catch {
            // partial line, ignore
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      setIsLoading(false)
    } finally {
      setIsStreaming(false)
    }
  }, [departure, destination, altitude, aircraftType])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") requestBriefing()
  }

  const hasBriefing = briefing.length > 0 || isStreaming

  return (
    <div className="min-h-screen bg-[#0a0d12] text-slate-200">
      {/* Top nav */}
      <nav className="border-b border-zinc-800/60 bg-black/30 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 rounded bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
            <Plane className="h-3.5 w-3.5 text-amber-400" />
          </div>
          <div>
            <span className="font-semibold text-sm text-white">Pre-Flight AI Briefer</span>
            <span className="text-[10px] text-zinc-600 ml-2 font-mono">v0.1</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-mono text-zinc-600 hidden sm:block">
            Powered by live FAA data + Claude AI
          </span>
          <a
            href="https://github.com/bsushin0/Preflight-AI-Briefer"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-500 hover:text-zinc-300 transition-colors"
            aria-label="GitHub"
          >
            <Github className="h-4 w-4" />
          </a>
          <a
            href="https://sushinbandha.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-500 hover:text-zinc-300 transition-colors"
            aria-label="Portfolio"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">

        {/* Hero headline */}
        <div className="text-center py-6">
          <div className="inline-flex items-center gap-2 text-[10px] font-mono text-amber-500/60 uppercase tracking-[0.3em] mb-3 bg-amber-500/5 border border-amber-500/10 px-3 py-1 rounded-full">
            <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
            Live FAA Weather Data
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Pre-Flight AI Briefer
          </h1>
          <p className="text-sm text-zinc-500 mt-2 max-w-xl mx-auto">
            Enter your departure airport to get a plain-English weather briefing powered by live METAR, TAF, SIGMET, and AIRMET data.
          </p>
          <p className="text-[11px] text-red-400/60 mt-2 max-w-lg mx-auto font-mono">
            ⚠ For situational awareness only. Always obtain an official FAA briefing at{" "}
            <a href="https://www.1800wxbrief.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-red-400">
              1800wxbrief.com
            </a>{" "}
            before any flight.
          </p>
        </div>

        {/* Input panel */}
        <div className="rounded-xl border border-zinc-800/80 bg-[#0f1318] p-5 space-y-4">
          <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">Flight Details</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <InputField
              label="Departure *"
              placeholder="KLAF"
              value={departure}
              onChange={(v) => setDeparture(v.toUpperCase())}
              onKeyDown={handleKeyDown}
              maxLength={4}
              required
            />
            <InputField
              label="Destination"
              placeholder="KORD (optional)"
              value={destination}
              onChange={(v) => setDestination(v.toUpperCase())}
              onKeyDown={handleKeyDown}
              maxLength={4}
            />
            <InputField
              label="Altitude (ft MSL)"
              placeholder="5500"
              value={altitude}
              onChange={setAltitude}
              onKeyDown={handleKeyDown}
              type="number"
            />
            <InputField
              label="Aircraft Type"
              placeholder="C172 (optional)"
              value={aircraftType}
              onChange={setAircraftType}
              onKeyDown={handleKeyDown}
            />
          </div>

          {error && (
            <p className="text-xs text-red-400 font-mono bg-red-500/5 border border-red-500/20 rounded px-3 py-2">
              {error}
            </p>
          )}

          <button
            onClick={requestBriefing}
            disabled={isLoading || isStreaming}
            className={cn(
              "w-full sm:w-auto flex items-center justify-center gap-2 rounded-lg px-6 py-2.5 text-sm font-semibold transition-all duration-150",
              "bg-amber-500 hover:bg-amber-400 text-black",
              "disabled:opacity-50 disabled:cursor-not-allowed",
              "focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            )}
          >
            {isLoading ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Fetching weather data…
              </>
            ) : isStreaming ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Generating briefing…
              </>
            ) : (
              <>
                <Plane className="h-4 w-4" />
                Request Briefing
              </>
            )}
          </button>
        </div>

        {/* Results grid */}
        {wx && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 animate-fade-in">
            {/* Left column: raw weather */}
            <div className="lg:col-span-1 space-y-4">
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest px-1">Raw Weather</p>

              <WxCard label="Departure" metar={wx.departureMETAR} />
              {wx.destinationMETAR !== null && (
                <WxCard label="Destination" metar={wx.destinationMETAR} />
              )}

              {/* SIGMETs / AIRMETs */}
              <div className="rounded-lg border border-zinc-800/80 bg-[#0f1318] p-4">
                <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-3">
                  SIGMETs / AIRMETs
                </p>
                <SigmetStrip sigmets={wx.sigmets} airmets={wx.airmets} />
              </div>

              {/* Data freshness */}
              <p className="text-[10px] font-mono text-zinc-600 px-1">
                Data fetched: {wx.fetchedAt} UTC
              </p>
            </div>

            {/* Right column: AI briefing */}
            <div className="lg:col-span-2">
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest px-1 mb-3">
                AI Briefing
              </p>
              <BriefingOutput text={briefing} isStreaming={isStreaming} />
            </div>
          </div>
        )}

        {/* Empty state */}
        {!wx && !isLoading && !isStreaming && (
          <div className="text-center py-16 text-zinc-700">
            <Plane className="h-10 w-10 mx-auto mb-3 opacity-30" />
            <p className="text-sm font-mono">Enter a departure ICAO and request your briefing</p>
            <p className="text-xs font-mono mt-1 opacity-60">Try: KLAF, KORD, KJFK, KSFO</p>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800/60 py-4 px-6 text-center mt-8">
        <p className="text-[10px] font-mono text-zinc-600">
          Weather data from{" "}
          <a href="https://aviationweather.gov" target="_blank" rel="noopener noreferrer" className="underline hover:text-zinc-400">
            aviationweather.gov
          </a>{" "}
          · AI by{" "}
          <a href="https://anthropic.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-zinc-400">
            Anthropic Claude
          </a>{" "}
          · Built by{" "}
          <a href="https://sushinbandha.com" target="_blank" rel="noopener noreferrer" className="underline hover:text-zinc-400">
            Sushin Bandha
          </a>
        </p>
      </footer>
    </div>
  )
}

// ─── Input Field Component ────────────────────────────────────────────────────
interface InputFieldProps {
  label: string
  placeholder: string
  value: string
  onChange: (v: string) => void
  onKeyDown?: (e: React.KeyboardEvent) => void
  maxLength?: number
  required?: boolean
  type?: string
}

function InputField({ label, placeholder, value, onChange, onKeyDown, maxLength, required, type = "text" }: InputFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        required={required}
        className={cn(
          "rounded-lg border border-zinc-700/60 bg-black/40 px-3 py-2",
          "text-sm font-mono text-white placeholder:text-zinc-600",
          "focus:outline-none focus:border-amber-500/50 focus:bg-black/60",
          "transition-colors duration-150"
        )}
      />
    </div>
  )
}
