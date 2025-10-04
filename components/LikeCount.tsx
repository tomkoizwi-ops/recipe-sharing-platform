'use client'

import { Heart } from 'lucide-react'
import { useLikes } from '@/lib/hooks/useLikes'

interface LikeCountProps {
  recipeId: string
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  className?: string
}

export default function LikeCount({ 
  recipeId, 
  size = 'sm', 
  showIcon = true,
  className = '' 
}: LikeCountProps) {
  const { likeCount, loading } = useLikes(recipeId)

  const sizeClasses = {
    sm: 'h-3 w-3',
    md: 'h-4 w-4',
    lg: 'h-5 w-5'
  }

  const textSizeClasses = {
    sm: 'text-xs',
    md: 'text-sm',
    lg: 'text-base'
  }

  if (loading) {
    return (
      <div className={`flex items-center space-x-1 ${className}`}>
        {showIcon && <Heart className={`${sizeClasses[size]} text-gray-300`} />}
        <span className={`${textSizeClasses[size]} text-gray-300`}>...</span>
      </div>
    )
  }

  return (
    <div className={`flex items-center space-x-1 ${className}`}>
      {showIcon && <Heart className={`${sizeClasses[size]} text-gray-500`} />}
      <span className={`${textSizeClasses[size]} text-gray-600 font-medium`}>
        {likeCount}
      </span>
    </div>
  )
}
