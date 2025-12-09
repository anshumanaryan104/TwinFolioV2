'use client'

import { useRouter } from 'next/navigation'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Brain, Sparkles, Trash2, Edit } from 'lucide-react'
import { cn } from '@/lib/utils'
import { deleteTwinAction } from '@/app/actions/twins'
import { useState } from 'react'

interface TwinCardProps {
  twin: {
    id: string
    user_name: string
    twin_name: string
    tagline: string | null
    personality: string | null
    tone: string | null
    status: 'TRAINING' | 'PUBLISHED'
    created_at: string
    published_at: string | null
  }
  showActions?: boolean
  onDeleted?: () => void
}

export function TwinCard({ twin, showActions = false, onDeleted }: TwinCardProps) {
  const router = useRouter()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation()

    if (!confirm(`Are you sure you want to delete "${twin.twin_name}"?`)) {
      return
    }

    setIsDeleting(true)
    const result = await deleteTwinAction(twin.id)

    if (result.success) {
      onDeleted?.()
    } else {
      alert(result.error || 'Failed to delete twin')
      setIsDeleting(false)
    }
  }

  const handleClick = () => {
    router.push(`/twins/${twin.id}`)
  }

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation()
    router.push(`/twins/${twin.id}/edit`)
  }

  const initials = twin.twin_name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div
      onClick={handleClick}
      className={cn(
        "group relative p-6 rounded-2xl border border-gray-200 bg-white cursor-pointer",
        "hover:border-violet-300 hover:shadow-lg transition-all duration-200",
        isDeleting && "opacity-50 pointer-events-none"
      )}
    >
      <div className="flex items-start gap-4">
        <Avatar className="h-14 w-14 border-2 border-violet-100">
          <AvatarFallback className="bg-gradient-to-br from-violet-500 to-purple-600 text-white font-semibold">
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg text-gray-900 truncate">
                {twin.twin_name}
              </h3>
              <p className="text-sm text-gray-500 mt-0.5">by {twin.user_name}</p>
            </div>

            {showActions && (
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleEdit}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>

          {twin.tagline && (
            <p className="text-sm text-gray-600 mt-2 line-clamp-2">
              {twin.tagline}
            </p>
          )}

          <div className="flex items-center gap-3 mt-3">
            {twin.personality && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Brain className="h-3.5 w-3.5" />
                <span className="capitalize">{twin.personality}</span>
              </div>
            )}
            {twin.tone && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <Sparkles className="h-3.5 w-3.5" />
                <span className="capitalize">{twin.tone}</span>
              </div>
            )}
            <div className={cn(
              "ml-auto text-xs font-medium px-2 py-1 rounded-full",
              twin.status === 'PUBLISHED'
                ? "bg-green-100 text-green-700"
                : "bg-yellow-100 text-yellow-700"
            )}>
              {twin.status}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
