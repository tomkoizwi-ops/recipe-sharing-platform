'use client'

import { useState, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Upload, X, Camera } from 'lucide-react'

interface PhotoUploadProps {
  onPhotoUploaded: (url: string, altText: string) => void
  currentPhotoUrl?: string | null
  currentAltText?: string | null
  disabled?: boolean
}

export default function PhotoUpload({ 
  onPhotoUploaded, 
  currentPhotoUrl, 
  currentAltText,
  disabled = false 
}: PhotoUploadProps) {
  const [uploading, setUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(currentPhotoUrl || null)
  const [altText, setAltText] = useState(currentAltText || '')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be smaller than 5MB')
      return
    }

    setUploading(true)

    try {
      // Create preview
      const preview = URL.createObjectURL(file)
      setPreviewUrl(preview)

      // Generate unique filename
      const fileExt = file.name.split('.').pop()
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`
      const filePath = fileName

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('recipe-photos')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (uploadError) {
        console.error('Upload error:', uploadError)
        alert(`Failed to upload image: ${uploadError.message}`)
        setPreviewUrl(null)
        return
      }

      // Get public URL
      const { data } = supabase.storage
        .from('recipe-photos')
        .getPublicUrl(uploadData.path)

      // Call parent callback
      onPhotoUploaded(data.publicUrl, altText || file.name)

    } catch (error) {
      console.error('Error uploading file:', error)
      alert('Failed to upload image. Please try again.')
      setPreviewUrl(null)
    } finally {
      setUploading(false)
    }
  }

  const handleRemovePhoto = () => {
    setPreviewUrl(null)
    setAltText('')
    onPhotoUploaded('', '')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleAltTextChange = (text: string) => {
    setAltText(text)
    if (previewUrl) {
      onPhotoUploaded(previewUrl, text)
    }
  }

  return (
    <div className="space-y-4">
      {/* Photo Preview */}
      {previewUrl && (
        <div className="relative">
          <img
            src={previewUrl}
            alt={altText || 'Recipe preview'}
            className="w-full h-48 object-cover rounded-lg border border-gray-200"
          />
          <button
            type="button"
            onClick={handleRemovePhoto}
            disabled={disabled}
            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Upload Button */}
      {!previewUrl && (
        <div
          onClick={() => !disabled && fileInputRef.current?.click()}
          className={`w-full h-48 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-orange-500 transition-colors ${
            disabled ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          <Camera className="h-12 w-12 text-gray-400 mb-2" />
          <p className="text-gray-600 font-medium">Click to upload recipe photo</p>
          <p className="text-gray-400 text-sm">PNG, JPG up to 5MB</p>
        </div>
      )}

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled}
      />

      {/* Alt Text Input */}
      {previewUrl && (
        <div>
          <label htmlFor="photo-alt-text" className="block text-sm font-medium text-gray-700 mb-2">
            Photo Description (for accessibility)
          </label>
          <input
            type="text"
            id="photo-alt-text"
            value={altText}
            onChange={(e) => handleAltTextChange(e.target.value)}
            placeholder="Describe the recipe photo..."
            className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent text-black"
            disabled={disabled}
          />
        </div>
      )}

      {/* Upload Status */}
      {uploading && (
        <div className="flex items-center space-x-2 text-orange-600">
          <Upload className="h-4 w-4 animate-pulse" />
          <span className="text-sm">Uploading...</span>
        </div>
      )}
    </div>
  )
}
