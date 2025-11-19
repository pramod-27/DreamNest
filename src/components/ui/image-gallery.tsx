'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight, X, ZoomIn, Download, Share2 } from 'lucide-react'
import { Button } from './button'
import { cn } from '@/lib/utils'
import { generateOptimizedUrls, generatePlaceholder, getOptimalImageSize } from '@/lib/image-optimization'

interface GalleryImage {
  url: string
  alt: string
  title?: string
  description?: string
}

interface ImageGalleryProps {
  images: GalleryImage[]
  className?: string
  showThumbnails?: boolean
  allowDownload?: boolean
  allowShare?: boolean
  aspectRatio?: 'square' | 'video' | 'auto'
  initialIndex?: number
  onClose?: () => void
}

export function ImageGallery({
  images,
  className,
  showThumbnails = true,
  allowDownload = false,
  allowShare = false,
  aspectRatio = 'auto',
  initialIndex = 0,
  onClose
}: ImageGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [touchStart, setTouchStart] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  const currentImage = images[currentIndex]
  const hasMultipleImages = images.length > 1

  // Generate optimized URLs for current image
  const optimizedImages = React.useMemo(() => {
    if (!currentImage?.url) return null

    const imagePath = currentImage.url.replace(/.*\/dreamnest-images\//, '')
    return generateOptimizedUrls(imagePath, 'community', currentImage.alt)
  }, [currentImage])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!hasMultipleImages) return

      switch (e.key) {
        case 'ArrowLeft':
          navigate('prev')
          break
        case 'ArrowRight':
          navigate('next')
          break
        case 'Escape':
          if (isFullscreen) {
            setIsFullscreen(false)
          } else if (onClose) {
            onClose()
          }
          break
        case 'f':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault()
            setIsFullscreen(!isFullscreen)
          }
          break
      }
    }

    if (isFullscreen) {
      document.addEventListener('keydown', handleKeyDown)
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [currentIndex, hasMultipleImages, isFullscreen, onClose])

  // Touch/swipe navigation
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchStart({ x: e.touches[0].clientX, y: e.touches[0].clientY })
  }, [])

  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (!touchStart || !hasMultipleImages) return

    const touchEnd = { x: e.changedTouches[0].clientX, y: e.changedTouches[0].clientY }
    const deltaX = touchEnd.x - touchStart.x
    const deltaY = touchEnd.y - touchStart.y

    // Minimum swipe distance
    const minSwipeDistance = 50

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (Math.abs(deltaX) > minSwipeDistance) {
        if (deltaX > 0) {
          navigate('next')
        } else {
          navigate('prev')
        }
      }
    }
  }, [touchStart, hasMultipleImages])

  const navigate = useCallback((direction: 'next' | 'prev') => {
    setIsLoading(true)
    if (direction === 'next') {
      setCurrentIndex((prev) => (prev + 1) % images.length)
    } else {
      setCurrentIndex((prev) => (prev - 1 + images.length) % images.length)
    }
  }, [images.length])

  // Go to specific image
  const goToImage = useCallback((index: number) => {
    if (index >= 0 && index < images.length) {
      setIsLoading(true)
      setCurrentIndex(index)
    }
  }, [images.length])

  // Download image
  const handleDownload = useCallback(async () => {
    if (!currentImage?.url) return

    try {
      const response = await fetch(currentImage.url)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)

      const link = document.createElement('a')
      link.href = url
      link.download = currentImage.title || `image-${currentIndex + 1}.jpg`
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Error downloading image:', error)
    }
  }, [currentImage, currentIndex])

  // Share image
  const handleShare = useCallback(async () => {
    if (navigator.share && currentImage) {
      try {
        await navigator.share({
          title: currentImage.title || 'Image',
          text: currentImage.description || '',
          url: window.location.href
        })
      } catch (error) {
        console.error('Error sharing:', error)
      }
    }
  }, [currentImage])

  // Handle image load
  const handleImageLoad = useCallback(() => {
    setIsLoading(false)
  }, [])

  // Get responsive image source
  const getImageSrc = useCallback(() => {
    if (!optimizedImages) return currentImage?.url

    const containerWidth = containerRef.current?.clientWidth || window.innerWidth
    return getOptimalImageSize(optimizedImages, containerWidth, 800) // 800px default container width
  }, [optimizedImages, currentImage, containerRef])

  // Get thumbnail source
  const getThumbnailSrc = useCallback(() => {
    if (!optimizedImages?.thumbnail) return generatePlaceholder(64, 64)
    return optimizedImages.thumbnail
  }, [optimizedImages])

  return (
    <div className={cn('fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center', className)}>
      {/* Close button */}
      <button
        onClick={onClose}
        className="absolute top-4 right-4 z-50 p-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-full hover:bg-opacity-30 transition-all"
        aria-label="Close gallery"
      >
        <X className="h-6 w-6 text-white" />
      </button>

      {/* Main Gallery Container */}
      <div
        ref={containerRef}
        className={cn(
          'relative max-w-7xl mx-auto w-full h-full flex flex-col',
          isFullscreen && 'h-screen'
        )}
      >
        {/* Gallery Header */}
        <div className="flex items-center justify-between p-4 text-white">
          <div className="flex items-center space-x-4">
            <span className="text-lg font-medium">
              {currentIndex + 1} / {images.length}
            </span>
            {currentImage?.title && (
              <span className="text-xl font-semibold">
                {currentImage.title}
              </span>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {allowDownload && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDownload}
                className="text-white hover:bg-white hover:bg-opacity-20"
              >
                <Download className="h-4 w-4" />
              </Button>
            )}
            {allowShare && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                className="text-white hover:bg-white hover:bg-opacity-20"
              >
                <Share2 className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="text-white hover:bg-white hover:bg-opacity-20"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Main Image */}
        <div className="flex-1 relative flex items-center justify-center p-4">
          <div
            className="relative max-w-full max-h-full"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {optimizedImages && (
              <Image
                src={getImageSrc()}
                alt={currentImage?.alt}
                fill
                priority
                className={cn(
                  'object-contain rounded-lg shadow-2xl transition-opacity duration-300',
                  isLoading ? 'opacity-0' : 'opacity-100'
                )}
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
                onLoad={handleImageLoad}
                placeholder="blur"
                blurDataURL={generatePlaceholder(800, 600)}
              />
            )}

            {/* Loading State */}
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white"></div>
              </div>
            )}
          </div>

          {/* Navigation Arrows */}
          {hasMultipleImages && (
            <>
              <button
                onClick={() => navigate('prev')}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-full hover:bg-opacity-30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoading}
                aria-label="Previous image"
              >
                <ChevronLeft className="h-6 w-6 text-white" />
              </button>
              <button
                onClick={() => navigate('next')}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white bg-opacity-20 backdrop-blur-sm rounded-full hover:bg-opacity-30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isLoading}
                aria-label="Next image"
              >
                <ChevronRight className="h-6 w-6 text-white" />
              </button>
            </>
          )}

          {/* Description Overlay */}
          {currentImage?.description && (
            <div className="absolute bottom-4 left-4 right-4 p-4 bg-black bg-opacity-50 backdrop-blur-sm rounded-lg text-white">
              <p className="text-sm">{currentImage.description}</p>
            </div>
          )}
        </div>

        {/* Thumbnail Navigation */}
        {showThumbnails && hasMultipleImages && (
          <div className="p-4 flex space-x-2 overflow-x-auto">
            {images.map((image, index) => (
              <button
                key={index}
                onClick={() => goToImage(index)}
                className={cn(
                  'relative flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden transition-all',
                  index === currentIndex
                    ? 'ring-2 ring-white ring-opacity-50'
                    : 'opacity-60 hover:opacity-100'
                )}
              >
                <Image
                  src={getThumbnailSrc()}
                  alt={image.alt}
                  fill
                  className="object-cover"
                  sizes="80px"
                />
                {index === currentIndex && (
                  <div className="absolute inset-0 ring-2 ring-white ring-opacity-50 rounded-lg" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Lightbox Gallery Component (for inline usage)
interface LightboxGalleryProps extends Omit<ImageGalleryProps, 'onClose'> {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function LightboxGallery({
  isOpen,
  onOpenChange,
  ...props
}: LightboxGalleryProps) {
  if (!isOpen) return null

  return (
    <ImageGallery
      {...props}
      onClose={() => onOpenChange(false)}
    />
  )
}

// Simple Thumbnail Grid Component
interface ThumbnailGridProps {
  images: GalleryImage[]
  columns?: number
  gap?: number
  aspectRatio?: 'square' | 'video' | 'auto'
  onImageClick?: (index: number) => void
  className?: string
}

export function ThumbnailGrid({
  images,
  columns = 3,
  gap = 4,
  aspectRatio = 'square',
  onImageClick,
  className
}: ThumbnailGridProps) {
  return (
    <div
      className={cn(
        'grid gap-4',
        `grid-cols-${columns}`,
        className
      )}
      style={{
        gap: `${gap * 4}px`
      }}
    >
      {images.map((image, index) => (
        <button
          key={index}
          onClick={() => onImageClick?.(index)}
          className="relative group overflow-hidden rounded-lg hover:ring-2 hover:ring-blue-500 transition-all focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <div className="relative w-full pt-[100%]">
            <Image
              src={image.url}
              alt={image.alt}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              placeholder="blur"
              blurDataURL={generatePlaceholder(200, 200)}
            />
          </div>
          {image.title && (
            <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/70 to-transparent text-white">
              <p className="text-xs font-medium truncate">{image.title}</p>
            </div>
          )}
        </button>
      ))}
    </div>
  )
}