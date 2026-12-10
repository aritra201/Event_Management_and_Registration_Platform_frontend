import { ImagePlus, Loader2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/Button'
import { uploadImage } from '@/features/uploads/api'
import { cn } from '@/lib/cn'
import { getApiMessage } from '@/lib/errors'

/**
 * @param {{
 *   label: string
 *   value?: string | null
 *   onChange: (url: string | null) => void
 *   folder?: string
 *   aspect?: 'banner' | 'square'
 * }} props
 */
export function ImageUploader({
  label,
  value,
  onChange,
  folder = 'events',
  aspect = 'banner',
}) {
  const inputRef = useRef(null)
  const [uploading, setUploading] = useState(false)

  async function handleFile(file) {
    setUploading(true)
    try {
      const data = await uploadImage(file, folder)
      onChange(data.url)
      toast.success('Image uploaded')
    } catch (err) {
      toast.error(err.message ?? getApiMessage(err, 'Upload failed'))
    } finally {
      setUploading(false)
    }
  }

  const boxClass =
    aspect === 'banner' ? 'aspect-[21/9] max-h-40' : 'aspect-square size-28'

  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-700">{label}</p>
      {value ? (
        <div className={cn('relative overflow-hidden rounded-lg border border-slate-200', boxClass)}>
          <img src={value} alt="" className="size-full object-cover" />
          <button
            type="button"
            className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 shadow hover:bg-white"
            onClick={() => onChange(null)}
            aria-label="Remove image"
          >
            <X className="size-4 text-slate-700" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className={cn(
            'flex w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 text-sm text-slate-600 transition hover:border-indigo-400 hover:bg-indigo-50/50',
            boxClass,
            uploading && 'pointer-events-none opacity-70',
          )}
        >
          {uploading ? (
            <Loader2 className="size-6 animate-spin text-indigo-600" />
          ) : (
            <ImagePlus className="size-6 text-slate-400" />
          )}
          <span>{uploading ? 'Uploading…' : 'Upload image'}</span>
          <span className="text-xs text-slate-400">PNG, JPG, WebP · max 5 MB</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) handleFile(file)
          e.target.value = ''
        }}
      />
      {value ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="mt-2"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
        >
          Replace image
        </Button>
      ) : null}
    </div>
  )
}