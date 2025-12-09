'use client'

import { useRouter } from 'next/navigation'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { MapPin, GraduationCap, DollarSign } from 'lucide-react'
import { cn } from '@/lib/utils'

interface UniversityCardProps {
  university: {
    id: string
    name: string
    country: string
    city: string | null
    location: string | null
    world_ranking: number | null
    programs_offered: string[]
    tuition_fee_range: string | null
    description: string | null
  }
}

export function UniversityCard({ university }: UniversityCardProps) {
  const router = useRouter()

  const handleClick = () => {
    router.push(`/universities/${university.id}`)
  }

  const initials = university.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const logoColors = [
    'bg-red-600',
    'bg-blue-600',
    'bg-green-600',
    'bg-purple-600',
    'bg-yellow-600',
    'bg-pink-600',
  ]

  const logoColor = logoColors[Math.abs(university.name.charCodeAt(0)) % logoColors.length]

  return (
    <div
      onClick={handleClick}
      className={cn(
        "group p-6 rounded-2xl border border-gray-200 bg-white cursor-pointer",
        "hover:border-blue-300 hover:shadow-lg transition-all duration-200"
      )}
    >
      <div className="flex items-start gap-4">
        <Avatar className="h-14 w-14 border-2 border-gray-100">
          <AvatarFallback className={cn(logoColor, "text-white font-bold text-sm")}>
            {initials}
          </AvatarFallback>
        </Avatar>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-lg text-gray-900 truncate">
                {university.name}
              </h3>
              <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-0.5">
                <MapPin className="h-3.5 w-3.5" />
                <span>
                  {university.city && `${university.city}, `}
                  {university.country}
                </span>
              </div>
            </div>

            {university.world_ranking && (
              <div className="text-right">
                <div className="text-xs text-gray-500">Ranking</div>
                <div className="text-lg font-bold text-blue-600">
                  #{university.world_ranking}
                </div>
              </div>
            )}
          </div>

          {university.description && (
            <p className="text-sm text-gray-600 mt-3 line-clamp-2">
              {university.description}
            </p>
          )}

          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
            {university.programs_offered.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>{university.programs_offered.length} Programs</span>
              </div>
            )}
            {university.tuition_fee_range && (
              <div className="flex items-center gap-1.5 text-xs text-gray-500">
                <DollarSign className="h-3.5 w-3.5" />
                <span>{university.tuition_fee_range}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
