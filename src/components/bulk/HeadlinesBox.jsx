import React from 'react'
import { useBulkStore } from '../../store/bulkStore'

export default function HeadlinesBox() {
  const { headlines, setHeadlines, images } = useBulkStore()

  const lines = headlines.split('\n').filter((l) => l.trim() !== '')
  const imageCount = images.length
  const headlineCount = lines.length
  const matched = Math.min(imageCount, headlineCount)
  const allMatched = imageCount > 0 && imageCount === headlineCount

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-medium text-text-muted uppercase tracking-wider">Headlines</label>
        <span className={`text-xs px-2 py-0.5 rounded-full font-mono ${allMatched ? 'bg-success/20 text-success' : 'bg-border text-text-muted'}`}>
          {imageCount} images · {headlineCount} headlines {allMatched ? '✓' : imageCount !== headlineCount ? '⚠' : ''}
        </span>
      </div>
      <textarea
        value={headlines}
        onChange={(e) => setHeadlines(e.target.value)}
        placeholder={`One headline per line, matching image order:\nThe brain processes 400 billion bits per second\nMars has the largest volcano in the solar system\n...`}
        rows={10}
        className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text resize-none font-mono placeholder:text-text-muted/50"
      />
      {headlineCount > 0 && (
        <div className="text-xs text-text-muted">
          {matched}/{Math.max(imageCount, headlineCount)} pairs matched
          {imageCount !== headlineCount && (
            <span className="text-yellow-400 ml-2">
              {imageCount > headlineCount
                ? `⚠ ${imageCount - headlineCount} image(s) without headlines`
                : `⚠ ${headlineCount - imageCount} extra headline(s)`}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
