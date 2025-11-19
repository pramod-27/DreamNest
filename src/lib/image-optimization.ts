import { supabase } from './supabase'

export interface ImageSizes {
  thumbnail: { width: 200; height: 200 }
  small: { width: 400; height: 300 }
  medium: { width: 800; height: 600 }
  large: { width: 1200; height: 800 }
  hero: { width: 1600; height: 900 }
}

export interface OptimizedImage {
  thumbnail?: string
  small?: string
  medium?: string
  large?: string
  hero?: string
  original: string
  alt: string
}

// Image size configurations for different use cases
export const IMAGE_SIZES: Record<string, ImageSizes> = {
  // Property images
  community: {
    thumbnail: { width: 200, height: 150 },
    small: { width: 400, height: 300 },
    medium: { width: 800, height: 600 },
    large: { width: 1200, height: 800 },
    hero: { width: 1600, height: 900 }
  },

  // Material images
  material: {
    thumbnail: { width: 150, height: 150 },
    small: { width: 300, height: 300 },
    medium: { width: 600, height: 400 },
    large: { width: 800, height: 600 },
    hero: { width: 1200, height: 800 }
  },

  // Flat images
  flat: {
    thumbnail: { width: 200, height: 150 },
    small: { width: 400, height: 300 },
    medium: { width: 800, height: 600 },
    large: { width: 1200, height: 900 },
    hero: { width: 1600, height: 1200 }
  },

  // Amenity icons
  amenity: {
    thumbnail: { width: 64, height: 64 },
    small: { width: 128, height: 128 },
    medium: { width: 256, height: 256 },
    large: { width: 512, height: 512 },
    hero: { width: 1024, height: 1024 }
  }
}

// Generate signed URL for Supabase Storage
export async function getSignedUrl(path: string, expiresIn: number = 3600): Promise<string> {
  try {
    const { data, error } = await supabase.storage
      .from('dreamnest-images')
      .createSignedUrl(path, expiresIn)

    if (error) throw error
    return data.signedUrl
  } catch (error) {
    console.error('Error generating signed URL:', error)
    throw error
  }
}

// Generate optimized image URLs with multiple sizes
export function generateOptimizedUrls(
  imagePath: string,
  type: keyof typeof IMAGE_SIZES,
  alt: string = ''
): OptimizedImage {
  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const sizes = IMAGE_SIZES[type]

  // Generate URLs for different image sizes
  const urls: OptimizedImage = {
    original: `${baseUrl}/storage/v1/object/public/dreamnest-images/${imagePath}`,
    alt
  }

  // Add size-specific URLs
  Object.entries(sizes).forEach(([sizeName, dimensions]) => {
    const { width, height } = dimensions
    urls[sizeName as keyof OptimizedImage] = `${baseUrl}/storage/v1/render/image/public/dreamnest-images/${imagePath}?width=${width}&height=${height}&format=webp&quality=80`
  })

  return urls
}

// Upload and optimize image
export async function uploadImage(
  file: File,
  folder: string,
  type: keyof typeof IMAGE_SIZES = 'community'
): Promise<string> {
  try {
    // Generate unique filename
    const fileExt = file.name.split('.').pop()
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`

    // Upload original file
    const { data, error } = await supabase.storage
      .from('dreamnest-images')
      .upload(fileName, file, {
        cacheControl: '31536000', // 1 year
        upsert: true
      })

    if (error) throw error

    // Return the path for future reference
    return data.path
  } catch (error) {
    console.error('Error uploading image:', error)
    throw error
  }
}

// Multiple image upload helper
export async function uploadImages(
  files: File[],
  folder: string,
  type: keyof typeof IMAGE_SIZES = 'community'
): Promise<string[]> {
  const uploadPromises = files.map(file => uploadImage(file, folder, type))
  return Promise.all(uploadPromises)
}

// Delete image from storage
export async function deleteImage(imagePath: string): Promise<void> {
  try {
    const { error } = await supabase.storage
      .from('dreamnest-images')
      .remove([imagePath])

    if (error) throw error
  } catch (error) {
    console.error('Error deleting image:', error)
    throw error
  }
}

// Get image metadata
export function getImageMetadata(file: File): Promise<{
  width: number
  height: number
  size: number
  type: string
}> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const objectUrl = URL.createObjectURL(file)

    img.onload = () => {
      resolve({
        width: img.naturalWidth,
        height: img.naturalHeight,
        size: file.size,
        type: file.type
      })
      URL.revokeObjectURL(objectUrl)
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Failed to load image'))
    }

    img.src = objectUrl
  })
}

// Generate placeholder image (blur hash)
export function generatePlaceholder(width: number, height: number): string {
  return `data:image/svg+xml;base64,${Buffer.from(`
    <svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f3f4f6"/>
      <rect width="40%" height="40%" x="30%" y="30%" fill="#e5e7eb"/>
      <circle cx="50%" cy="40%" r="8%" fill="#d1d5db"/>
    </svg>
  `).toString('base64')}`
}

// Check if image is optimized (WebP format)
export function isWebPImage(url: string): boolean {
  return url.includes('format=webp')
}

// Get most appropriate image size based on screen size
export function getOptimalImageSize(
  images: OptimizedImage,
  screenWidth: number,
  containerWidth?: number
): string {
  const width = containerWidth || screenWidth

  // Return original if no optimized versions
  if (!images.small && !images.medium && !images.large) {
    return images.original
  }

  // Choose appropriate size based on screen width
  if (width <= 400) {
    return images.small || images.original
  } else if (width <= 768) {
    return images.medium || images.small || images.original
  } else if (width <= 1200) {
    return images.large || images.medium || images.original
  } else {
    return images.hero || images.large || images.medium || images.original
  }
}

// Lazy loading hook for images
export function useImageObserver() {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set())

  const observeImage = (src: string, element: HTMLImageElement) => {
    if (loadedImages.has(src)) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          element.src = src
          setLoadedImages(prev => new Set([...prev, src]))
          observer.unobserve(element)
        }
      },
      {
        rootMargin: '50px' // Start loading 50px before image comes into view
      }
    )

    observer.observe(element)
  }

  return { observeImage, isLoaded: (src: string) => loadedImages.has(src) }
}

// Preload critical images
export function preloadImages(urls: string[]): Promise<void[]> {
  const promises = urls.map(url => {
    return new Promise<void>((resolve, reject) => {
      const img = new Image()
      img.onload = () => resolve()
      img.onerror = reject
      img.src = url
    })
  })

  return Promise.all(promises)
}

// Image compression utility (for client-side compression)
export async function compressImage(
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.8
): Promise<File> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()

    img.onload = () => {
      // Calculate new dimensions
      let { width, height } = img

      if (width > maxWidth) {
        height = (height * maxWidth) / width
        width = maxWidth
      }

      if (height > maxHeight) {
        width = (width * maxHeight) / height
        height = maxHeight
      }

      canvas.width = width
      canvas.height = height

      // Draw and compress
      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => {
          if (blob) {
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            })
            resolve(compressedFile)
          } else {
            reject(new Error('Failed to compress image'))
          }
        },
        'image/jpeg',
        quality
      )
    }

    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

// Batch image compression
export async function compressImages(
  files: File[],
  options: { maxWidth?: number; maxHeight?: number; quality?: number } = {}
): Promise<File[]> {
  const promises = files.map(file => compressImage(file, options.maxWidth, options.maxHeight, options.quality))
  return Promise.all(promises)
}