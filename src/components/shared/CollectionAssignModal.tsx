import { useState } from 'react'
import type { FormEvent } from 'react'
import { useAtlasStore } from '../../store/useAtlasStore'
import { Overlay } from '../primitives/Overlay'
import { ActionButton } from '../primitives/Action'
import { TextField } from '../primitives/Field'
import { CheckIcon, PlusIcon } from '../primitives/Icons'

export function CollectionAssignModal({
  open,
  onClose,
  topicSlug,
  topicTitle,
}: {
  open: boolean
  onClose: () => void
  topicSlug: string
  topicTitle: string
}) {
  const collections = useAtlasStore((s) => s.collections)
  const createCollection = useAtlasStore((s) => s.createCollection)
  const toggleTopicInCollection = useAtlasStore((s) => s.toggleTopicInCollection)
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  const handleCreate = (e: FormEvent) => {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('Enter a collection name of at least 2 characters.')
      return
    }
    const created = createCollection(name, '')
    toggleTopicInCollection(created.id, topicSlug)
    setName('')
    setError('')
  }

  return (
    <Overlay open={open} onClose={onClose} title="Add to study set" description={`Curate "${topicTitle}" inside your local archive.`} maxWidthClass="max-w-md">
      <div className="p-6 flex flex-col gap-6">
        {collections.length > 0 ? (
          <ul className="border-t border-hairline">
            {collections.map((col) => {
              const inside = col.topicSlugs.includes(topicSlug)
              return (
                <li key={col.id} className="border-b border-hairline">
                  <button
                    type="button"
                    onClick={() => toggleTopicInCollection(col.id, topicSlug)}
                    aria-pressed={inside}
                    className="w-full min-h-[48px] flex items-center justify-between gap-3 py-2 text-left cursor-pointer hover:text-oxide transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-[14.5px] text-ink truncate">{col.name}</p>
                      <p className="font-mono text-[11px] text-ash tabular-nums">{col.topicSlugs.length} exhibits</p>
                    </div>
                    <span className={inside ? 'inline-flex h-5 w-5 items-center justify-center bg-ink text-gallery shrink-0' : 'inline-flex h-5 w-5 items-center justify-center border border-hairline-strong shrink-0'}>
                      {inside && <CheckIcon className="w-3 h-3" />}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <p className="text-[14px] text-slate leading-[1.6]">No study sets yet. Create one below to file this exhibit immediately.</p>
        )}

        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <TextField label="New study set" value={name} onChange={(e) => { setName(e.target.value); if (error) setError('') }} placeholder="e.g., Minds & Systems" error={error} />
          <ActionButton type="submit" tone="ink" size="sm" className="self-start">
            <PlusIcon className="w-3.5 h-3.5" />
            <span>Create and add</span>
          </ActionButton>
        </form>
      </div>
    </Overlay>
  )
}
