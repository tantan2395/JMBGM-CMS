'use client'

import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import { SermonPlayer } from './SermonPlayer'

type Props = {
  open: boolean
  onClose: () => void
  title: string
  audioUrl?: string
  videoUrl?: string
}

export function PlaybackModal({ open, onClose, title, audioUrl, videoUrl }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const headingId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (open) {
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [open])

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose()
      }}
      className="m-auto w-[min(92vw,48rem)] rounded-xl border border-[#E2D9CC] bg-[#FBF6EE] p-0 text-[#2F3E33] shadow-2xl backdrop:bg-black/70"
    >
      <div className="p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-4">
          <h3 id={headingId} className="font-semibold text-[#2F3E33]">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close playback dialog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#2F3E33] transition-colors hover:bg-[#EFE8DC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C1683B]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <SermonPlayer audioUrl={audioUrl} videoUrl={videoUrl} title={title} />
      </div>
    </dialog>
  )
}
