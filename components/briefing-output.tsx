"use client"

import { useEffect, useRef } from "react"
import { Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface BriefingOutputProps {
  text: string
  isStreaming: boolean
  className?: string
}

// Minimal markdown renderer — handles ## headers, **bold**, `code`, and bullet lists
function renderMarkdown(text: string): string {
  return text
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/^[•\-\*] (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/gs, (match) => `<ul>${match}</ul>`)
    .replace(/\n{2,}/g, '</p><p>')
    .replace(/^(?!<[hul])(.+)$/gm, (line) => line ? `<p>${line}</p>` : '')
    .replace(/<p><\/p>/g, '')
}

export function BriefingOutput({ text, isStreaming, className }: BriefingOutputProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isStreaming) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" })
    }
  }, [text, isStreaming])

  if (!text && !isStreaming) return null

  return (
    <div className={cn("rounded-lg border border-zinc-800/80 bg-[#0f1318] overflow-hidden", className)}>
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-zinc-800/80 bg-black/20">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse-slow" />
          <span className="text-xs font-mono text-zinc-400 uppercase tracking-widest">AI Weather Briefing</span>
        </div>
        {isStreaming && (
          <div className="flex items-center gap-1.5 text-xs text-amber-500/70">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span className="font-mono">Generating...</span>
          </div>
        )}
        {!isStreaming && text && (
          <span className="text-xs font-mono text-green-500/60">Complete</span>
        )}
      </div>

      {/* Content */}
      <div className="p-5 overflow-y-auto max-h-[600px]">
        <div
          className="briefing-output"
          dangerouslySetInnerHTML={{ __html: renderMarkdown(text) }}
        />
        {isStreaming && (
          <span className="inline-block w-1.5 h-4 bg-amber-500 animate-pulse ml-0.5 align-middle" />
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
