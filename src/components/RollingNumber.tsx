'use client'

import { useState } from 'react'

interface RollingNumberProps {
  value: number
  className?: string
}

export function RollingNumber({ value, className = '' }: RollingNumberProps) {
  const [track, setTrack] = useState({ current: value, prev: value, dir: 1 as 1 | -1 })

  if (track.current !== value) {
    setTrack({
      current: value,
      prev: track.current,
      dir: value > track.current ? 1 : -1,
    })
  }

  const hasChanged = track.prev !== track.current
  const enterAnim = track.dir === 1 ? 'animate-roll-in-up' : 'animate-roll-in-down'
  const exitAnim = track.dir === 1 ? 'animate-roll-out-up' : 'animate-roll-out-down'

  return (
    <span className={`relative inline-flex items-center justify-center overflow-hidden tabular-nums ${className}`}>
      <span className="invisible select-none" aria-hidden="true">
        {track.current}
      </span>

      {hasChanged && (
        <span
          key={`out-${track.current}-${track.prev}`}
          aria-hidden="true"
          className={`absolute inset-0 flex items-center justify-center pointer-events-none ${exitAnim}`}
        >
          {track.prev}
        </span>
      )}

      <span
        key={`in-${track.current}`}
        className={`absolute inset-0 flex items-center justify-center ${hasChanged ? enterAnim : ''}`}
      >
        {track.current}
      </span>
    </span>
  )
}
