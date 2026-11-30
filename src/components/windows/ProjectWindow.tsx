'use client'

import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { WorkspaceTheme } from '@/data/workspaces'
import { Project } from '@/data/projects'
import VideoBanner from '@/components/VideoBanner'

interface Props {
  theme: WorkspaceTheme
  project: Project
}

function PreviewModal({ project, theme, onClose, bannerVideo }: { project: Project; theme: WorkspaceTheme; onClose: () => void; bannerVideo?: HTMLVideoElement | null }) {
  const ref = useRef<HTMLDivElement>(null)
  const modalVid = useRef<HTMLVideoElement>(null)
  const imgs = project.images ?? [project.image]
  const isBoard = imgs.length > 1

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onClose])

  // Picks up from the banner's current moment, and hands the moment back on close.
  useEffect(() => {
    const v = modalVid.current
    const b = bannerVideo
    if (!v) return
    const start = b ? b.currentTime : 0
    b?.pause()
    const seek = () => { v.currentTime = start }
    if (v.readyState >= 1) seek()
    else v.addEventListener('loadedmetadata', seek, { once: true })
    v.muted = false
    v.play().catch(() => { v.muted = true; v.play().catch(() => {}) })
    return () => {
      if (!b) return
      b.currentTime = v.currentTime
      b.muted = true
      b.play().catch(() => {})
    }
  }, [bannerVideo])

  const modal = (
    <div
      ref={ref}
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 99999,
        background: 'rgba(0,0,0,0.88)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: '18px',
      } as React.CSSProperties}
    >
      <button
        onClick={onClose}
        style={{
          position: 'absolute', top: '20px', left: '20px',
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '6px',
          color: 'rgba(255,255,255,0.7)',
          fontSize: '11px', letterSpacing: '0.12em',
          padding: '7px 14px',
          cursor: 'pointer', fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}
      >
        <i className="ti ti-x" style={{ fontSize: '13px' }} /> CLOSE
      </button>

      {isBoard ? (
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '10px',
            maxWidth: '86vw',
          }}
        >
          {imgs.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={src}
              alt={`${project.title} screenshot ${i + 1}`}
              style={{
                width: '100%', height: 'auto',
                objectFit: 'cover',
                borderRadius: '8px',
                border: `1px solid ${theme.border}33`,
                display: 'block',
              }}
            />
          ))}
        </div>
      ) : project.video ? (
        <video
          ref={modalVid}
          src={project.video}
          poster={project.image}
          loop
          playsInline
          controls
          aria-label={`${project.title} demo video`}
          onClick={(e) => e.stopPropagation()}
          style={{
            maxWidth: '78vw', maxHeight: '68vh',
            objectFit: 'contain',
            borderRadius: '10px',
            boxShadow: '0 24px 80px rgba(0,0,0,0.8)',
            border: `1px solid ${theme.border}33`,
            display: 'block',
            background: '#000',
          }}
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={project.image}
          alt={project.title}
          onClick={(e) => e.stopPropagation()}
          style={{
            maxWidth: '78vw', maxHeight: '68vh',
            objectFit: 'contain',
            borderRadius: '10px',
            boxShadow: '0 24px 80px rgba(0,0,0,0.8)',
            border: `1px solid ${theme.border}33`,
            display: 'block',
          }}
        />
      )}

      <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', gap: '12px' }}>
        <a
          href={project.github}
          target="_blank" rel="noopener noreferrer"
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 22px',
            border: `1px solid ${theme.border}`,
            borderRadius: '6px',
            background: 'rgba(255,255,255,0.05)',
            color: theme.a1, fontSize: '11px', letterSpacing: '0.1em',
            textDecoration: 'none', fontFamily: 'inherit',
          }}
        >
          <i className="ti ti-brand-github" style={{ fontSize: '15px' }} />
          GITHUB
        </a>


        {project.showcase && (
          <a
            href={project.showcase}
            target="_blank" rel="noopener noreferrer"
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              padding: '10px 22px',
              border: `1px solid ${theme.border}`,
              borderRadius: '6px',
              background: `${theme.a3}20`,
              color: theme.a1, fontSize: '11px', letterSpacing: '0.1em',
              textDecoration: 'none', fontFamily: 'inherit',
            }}
          >
            <i className="ti ti-sparkles" style={{ fontSize: '15px' }} />
            {project.showcaseLabel ?? 'SHOWCASE'}
          </a>
        )}
      </div>
    </div>
  )

  return createPortal(modal, document.body)
}

export default function ProjectWindow({ theme, project }: Props) {
  const [slideIdx, setSlideIdx]       = useState(0)
  const [imgError, setImgError]       = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const bannerVid = useRef<HTMLVideoElement>(null)
  const [mounted, setMounted]         = useState(false)
  const imgs = project.images ?? []
  const hasSlides = imgs.length > 1

  useEffect(() => { setMounted(true) }, [])

  useEffect(() => {
    if (!hasSlides) return
    const id = setInterval(() => setSlideIdx(i => (i + 1) % imgs.length), 2800)
    return () => clearInterval(id)
  }, [hasSlides, imgs.length])

  const displaySrc = hasSlides ? imgs[slideIdx] : project.image

  return (
    <>
      {mounted && showPreview && (
        <PreviewModal project={project} theme={theme} onClose={() => setShowPreview(false)} bannerVideo={bannerVid.current} />
      )}

      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

        {/* Screenshot slot */}
        {project.video ? (
          <VideoBanner
            src={project.video}
            poster={project.image}
            title={project.title}
            videoRef={bannerVid}
            onExpand={() => setShowPreview(true)}
            style={{
              height: '140px', flexShrink: 0,
              borderBottom: '1px solid rgba(255,255,255,0.07)',
              margin: '-16px -16px 16px',
            }}
          />
        ) : (
        <div
          onClick={() => !imgError && setShowPreview(true)}
          style={{
            position: 'relative', height: '140px', flexShrink: 0,
            background: 'rgba(0,0,0,0.3)',
            borderBottom: '1px solid rgba(255,255,255,0.07)',
            margin: '-16px -16px 16px',
            overflow: 'hidden',
            cursor: imgError ? 'default' : 'zoom-in',
            userSelect: 'none',
          }}
        >
          {!imgError ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={displaySrc}
                src={displaySrc}
                alt={`${project.title} screenshot`}
                style={{
                  width: '100%', height: '100%', objectFit: 'cover', display: 'block',
                  animation: hasSlides ? 'ss-fade 0.4s ease' : undefined,
                }}
                onError={() => setImgError(true)}
              />
              <div className="screenshot-hover-overlay" />
              {hasSlides && (
                <div style={{
                  position: 'absolute', bottom: '7px', left: '50%',
                  transform: 'translateX(-50%)',
                  display: 'flex', gap: '5px',
                }}>
                  {imgs.map((_, i) => (
                    <div key={i} style={{
                      width: i === slideIdx ? '14px' : '5px',
                      height: '5px', borderRadius: '3px',
                      background: i === slideIdx ? theme.a1 : 'rgba(255,255,255,0.3)',
                      transition: 'all 0.25s ease',
                    }} />
                  ))}
                </div>
              )}
            </>
          ) : (
            <div style={{
              width: '100%', height: '100%', display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              fontSize: '9px', letterSpacing: '0.1em', color: theme.muted, opacity: 0.4,
            }}>
              [ screenshot coming soon ]
            </div>
          )}
        </div>
        )}

        {/* Project ID + title */}
        <p style={{ fontSize: '9px', color: theme.a2, letterSpacing: '0.15em', marginBottom: '5px' }}>
          {project.id}
        </p>
        <h2 style={{ fontSize: '18px', fontWeight: 700, color: theme.a1, marginBottom: '10px' }}>
          {project.title}
        </h2>

        {/* Description */}
        <p style={{ fontSize: '10px', color: theme.muted, lineHeight: 1.75, marginBottom: '14px' }}>
          {project.description}
        </p>

        {/* Tech pills */}
        <div style={{ marginBottom: '16px' }}>
          <p style={{ fontSize: '8px', letterSpacing: '0.15em', color: theme.muted, opacity: 0.5, marginBottom: '7px' }}>
            STACK
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {project.tech.map((t) => (
              <span key={t} className="pill-tag" style={{ borderColor: `${theme.border}55` }}>{t}</span>
            ))}
          </div>
        </div>

        {/* Links */}
        <div style={{
          paddingTop: '12px',
          borderTop: '1px solid rgba(255,255,255,0.07)',
          display: 'flex', flexDirection: 'column', gap: '10px', flex: 1,
        }}>
          <p style={{ fontSize: '8px', letterSpacing: '0.15em', color: theme.muted, opacity: 0.5 }}>LINKS</p>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <i className="ti ti-brand-github" style={{ fontSize: '16px', color: theme.muted, flexShrink: 0 }} />
            <div>
              <p style={{ fontSize: '8px', letterSpacing: '0.1em', color: theme.muted, marginBottom: '2px' }}>GITHUB</p>
              <a href={project.github} target="_blank" rel="noopener noreferrer"
                style={{ fontSize: '10px', color: theme.a1, textDecoration: 'none', opacity: 0.85 }}
                onClick={(e) => e.stopPropagation()}>
                {project.github.replace('https://github.com/', '')} ↗
              </a>
            </div>
          </div>


          {project.showcase && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className="ti ti-sparkles" style={{ fontSize: '16px', color: theme.muted, flexShrink: 0 }} />
              <div>
                <p style={{ fontSize: '8px', letterSpacing: '0.1em', color: theme.muted, marginBottom: '2px' }}>{project.showcaseLabel ?? 'SHOWCASE'}</p>
                <a href={project.showcase} target="_blank" rel="noopener noreferrer"
                  style={{ fontSize: '10px', color: theme.a1, textDecoration: 'none', opacity: 0.85 }}
                  onClick={(e) => e.stopPropagation()}>
                  {project.showcase.replace('https://github.com/', '')} ↗
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Status */}
        <div style={{
          marginTop: '12px', paddingTop: '10px',
          borderTop: '1px solid rgba(255,255,255,0.07)',
          display: 'flex', justifyContent: 'flex-end',
        }}>
          <span style={{ fontSize: '8px', letterSpacing: '0.12em', color: theme.a3 }}>★ COMPLETE</span>
        </div>
      </div>

      <style>{`
        @keyframes ss-fade {
          from { opacity: 0.4; }
          to   { opacity: 1; }
        }
      `}</style>
    </>
  )
}
