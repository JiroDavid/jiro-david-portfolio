'use client'

import { useEffect, useRef } from 'react'

interface Props {
  src: string
  poster: string
  title: string
  style?: React.CSSProperties
  videoRef?: React.RefObject<HTMLVideoElement>
  onExpand?: () => void
}

// Autoplays muted and loops. Hover unmutes, leaving mutes again. Click calls onExpand
// (the caller opens its preview from the current time), or toggles fullscreen without it.
export default function VideoBanner({ src, poster, title, style, videoRef, onExpand }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const ownRef = useRef<HTMLVideoElement>(null)
  const vidRef = videoRef ?? ownRef
  const hovering = useRef(false)

  const setSound = (on: boolean) => {
    const v = vidRef.current
    if (!v) return
    if (!on) {
      v.muted = true
      return
    }
    v.muted = false
    // Browsers refuse unmuted playback until the visitor has clicked the page once.
    // If that happens, fall back to muted so the video keeps playing from the same spot.
    v.play().catch(() => {
      v.muted = true
      v.play().catch(() => {})
    })
  }

  useEffect(() => {
    const onFirstInteraction = () => {
      if (hovering.current) setSound(true)
    }
    const onFullscreenChange = () => {
      if (!document.fullscreenElement && !hovering.current) setSound(false)
    }
    window.addEventListener('pointerdown', onFirstInteraction)
    document.addEventListener('fullscreenchange', onFullscreenChange)
    return () => {
      window.removeEventListener('pointerdown', onFirstInteraction)
      document.removeEventListener('fullscreenchange', onFullscreenChange)
    }
  }, [])

  const toggleFullscreen = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (onExpand) {
      setSound(false)
      onExpand()
      return
    }
    const wrap = wrapRef.current
    const v = vidRef.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null
    if (!wrap || !v) return
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {})
      return
    }
    setSound(true)
    if (wrap.requestFullscreen) wrap.requestFullscreen().catch(() => {})
    else v.webkitEnterFullscreen?.()
  }

  return (
    <div
      ref={wrapRef}
      className="video-banner"
      onMouseEnter={() => { hovering.current = true; setSound(true) }}
      onMouseLeave={() => { hovering.current = false; if (!document.fullscreenElement) setSound(false) }}
      onClick={toggleFullscreen}
      style={{ position: 'relative', overflow: 'hidden', cursor: 'zoom-in', background: '#000', ...style }}
    >
      <video
        ref={vidRef}
        src={src}
        poster={poster}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-label={`${title} demo video`}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
      <style>{`
        .video-banner:fullscreen { cursor: zoom-out; }
        .video-banner:fullscreen video { object-fit: contain !important; }
      `}</style>
    </div>
  )
}
