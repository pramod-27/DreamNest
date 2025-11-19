'use client'

import React, { useState, useEffect, useMemo } from 'react'
import Image from 'next/image'
import { Search, Filter, ChevronDown, Eye, ShoppingCart, Star, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { Slider } from '@/components/ui/slider'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'
import { formatCurrency } from '@/lib/utils'
import { generateOptimizedUrls } from '@/lib/image-optimization'
import { Material, AddOn } from '@/types'
import { LightboxGallery } from '@/components/ui/image-gallery'

interface MaterialCatalogProps {
  materials: Material[]
  onMaterialSelect?: (material: Material, quantity: number) => void
  selectedMaterials?: Map<string, { material: Material; quantity: number }>
  showPricing?: boolean
  allowQuantity?: boolean
  className?: string
}

interface MaterialFilterState {
  category: string[]
  subcategory: string[]
  brand: string[]
  package_tier: string[]
  price_range: [number, number]
  in_stock_only: boolean
  search: string
  sort_by: string
}

interface PackageTier {
  type: 'basic' | 'moderate' | 'premium'
  name: string
  description: string
  color: string
  bg_color: string
  border_color: string
}

const PACKAGE_TIERS: Record<string, PackageTier> = {
  basic: {
    type: 'basic',
    name: 'Basic',
    description: 'Budget-friendly options',
    color: 'text-gray-600',
    bg_color: 'bg-gray-50',
    border_color: 'border-gray-200'
  },
  moderate: {
    type: 'moderate',
    name: 'Moderate',
    description: 'Best value for money',
    color: 'text-blue-600',
    bg_color: 'bg-blue-50',
    border_color: 'border-blue-200'
  },
  premium: {
    type: 'premium',
    name: 'Premium',
    description: 'Premium quality',
    color: 'text-purple-600',
    bg_color: 'bg-purple-50',
    border_color: 'border-purple-200'
  }
}

const MATERIAL_CATEGORIES = [
  { value: 'flooring', label: 'Flooring' },
  { value: 'walls', label: 'Wall Finishes' },
  { value: 'ceiling', label: 'Ceiling' },
  { value: 'electrical', label: 'Electrical & Lighting' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'bathroom', label: 'Bathroom' },
  { value: 'doors', label: 'Doors & Windows' },
  { value: 'wardrobes', label: 'Wardrobes' },
  { value: 'other', label: 'Other' }
]

export function MaterialCatalog({
  materials,
  onMaterialSelect,
  selectedMaterials = new Map(),
  showPricing = true,
  allowQuantity = true,
  className
}: MaterialCatalogProps) {
  const [filters, setFilters] = useState<MaterialFilterState>({
    category: [],
    subcategory: [],
    brand: [],
    package_tier: [],
    price_range: [0, 10000],
    in_stock_only: false,
    search: '',
    sort_by: 'popularity'
  })

  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null)
  const [showDetailDialog, setShowDetailDialog] = useState(false)
  const [showGallery, setShowGallery] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)

  // Get unique values for filters
  const filterOptions = useMemo(() => {
    const categories = [...new Set(materials.map(m => m.category))]
    const subcategories = [...new Set(materials.map(m => m.subcategory).filter(Boolean))]
    const brands = [...new Set(materials.map(m => m.brand).filter(Boolean))]
    const tiers = [...new Set(materials.map(m => m.package_tier))]

    return { categories, subcategories, brands, tiers }
  }, [materials])

  // Filter materials based on current filters
  const filteredMaterials = useMemo(() => {
    return materials.filter(material => {
      // Category filter
      if (filters.category.length > 0 && !filters.category.includes(material.category)) {
        return false
      }

      // Subcategory filter
      if (filters.subcategory.length > 0 && material.subcategory &&
          !filters.subcategory.includes(material.subcategory)) {
        return false
      }

      // Brand filter
      if (filters.brand.length > 0 && material.brand &&
          !filters.brand.includes(material.brand)) {
        return false
      }

      // Package tier filter
      if (filters.package_tier.length > 0 && !filters.package_tier.includes(material.package_tier)) {
        return false
      }

      // Price range filter
      if (material.price_per_unit < filters.price_range[0] ||
          material.price_per_unit > filters.price_range[1]) {
        return false
      }

      // Stock filter
      if (filters.in_stock_only && !material.in_stock) {
        return false
      }

      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        return (
          material.name.toLowerCase().includes(searchLower) ||
          material.description?.toLowerCase().includes(searchLower) ||
          material.brand?.toLowerCase().includes(searchLower) ||
          material.subcategory?.toLowerCase().includes(searchLower)
        )
      }

      return true
    })
  }, [materials, filters])

  // Sort materials
  const sortedMaterials = useMemo(() => {
    const sorted = [...filteredMaterials]

    switch (filters.sort_by) {
      case 'price_low':
        sorted.sort((a, b) => a.price_per_unit - b.price_per_unit)
        break
      case 'price_high':
        sorted.sort((a, b) => b.price_per_unit - a.price_per_unit)
        break
      case 'name':
        sorted.sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'brand':
        sorted.sort((a, b) => (a.brand || '').localeCompare(b.brand || ''))
        break
      case 'popularity':
        sorted.sort((a, b) => (b.popularity_score || 0) - (a.popularity_score || 0))
        break
      default:
        return sorted
    }

    return sorted
  }, [filteredMaterials, filters.sort_by])

  // Handle material selection
  const handleMaterialSelect = (material: Material, quantity: number = 1) => {
    if (onMaterialSelect) {
      onMaterialSelect(material, quantity)
    }
  }

  // Handle filter changes
  const handleFilterChange = (key: keyof MaterialFilterState, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  // Toggle category filter
  const toggleCategory = (category: string) => {
    setFilters(prev => ({
      ...prev,
      category: prev.category.includes(category)
        ? prev.category.filter(c => c !== category)
        : [...prev.category, category]
    }))
  }

  // Get material images for gallery
  const getMaterialImages = (material: Material) => {
    if (!material.images || material.images.length === 0) {
      return []
    }

    return material.images.map((url, index) => ({
      url: url.startsWith('http') ? url : `/images/materials/${url}`,
      alt: `${material.name} - Image ${index + 1}`,
      title: material.name,
      description: material.description || `${material.name} in ${PACKAGE_TIERS[material.package_tier].name} category`
    }))
  }

  return (
    <TooltipProvider>
      <div className={cn('space-y-6', className)}>
      {/* Search and Filter Header */}
      <div className="flex flex-col space-y-4 lg:flex-row lg:items-center lg:justify-between lg:space-y-0">
        {/* Search */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search materials..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Sort */}
        <Select value={filters.sort_by} onValueChange={(value) => handleFilterChange('sort_by', value)}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="popularity">Most Popular</SelectItem>
            <SelectItem value="price_low">Price: Low to High</SelectItem>
            <SelectItem value="price_high">Price: High to Low</SelectItem>
            <SelectItem value="name">Name: A-Z</SelectItem>
            <SelectItem value="brand">Brand: A-Z</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Category Filters */}
      <div className="flex flex-wrap gap-2">
        {MATERIAL_CATEGORIES.map((category) => (
          <Button
            key={category.value}
            variant={filters.category.includes(category.value) ? 'default' : 'outline'}
            size="sm"
            onClick={() => toggleCategory(category.value)}
            className="text-xs"
          >
            {category.label}
          </Button>
        ))}
      </div>

      {/* Advanced Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Package Tier Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Package Tier</label>
          <div className="flex flex-wrap gap-2">
            {Object.entries(PACKAGE_TIERS).map(([key, tier]) => (
              <Button
                key={key}
                variant={filters.package_tier.includes(key) ? 'default' : 'outline'}
                size="sm"
                onClick={() => {
                  setFilters(prev => ({
                    ...prev,
                    package_tier: prev.package_tier.includes(key)
                      ? prev.package_tier.filter(t => t !== key)
                      : [...prev.package_tier, key]
                  }))
                }}
                className={cn(
                  'text-xs',
                  tier.bg_color,
                  tier.border_color
                )}
              >
                {tier.name}
              </Button>
            ))}
          </div>
        </div>

        {/* Price Range Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium">
            Price Range: {formatCurrency(filters.price_range[0])} - {formatCurrency(filters.price_range[1])}
          </label>
          <div className="space-y-4">
            <Slider
              value={filters.price_range}
              onValueChange={(value) => handleFilterChange('price_range', value)}
              max={10000}
              step={100}
              className="w-full"
            />
          </div>
        </div>

        {/* Brand Filter */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Brand</label>
          <Select
            value=""
            onValueChange={(value) => {
              if (value) {
                handleFilterChange('brand', [...filters.brand, value])
              }
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="All Brands" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="">All Brands</SelectItem>
              {filterOptions.brands.map((brand) => (
                <SelectItem key={brand} value={brand || ''}>
                  {brand}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Selected Brands */}
          {filters.brand.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {filters.brand.map((brand) => (
                <Badge
                  key={brand}
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => {
                    handleFilterChange('brand', filters.brand.filter(b => b !== brand))
                  }}
                >
                  {brand} ×
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Additional Filters */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Additional Filters</label>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="in-stock"
                checked={filters.in_stock_only}
                onCheckedChange={(checked) => handleFilterChange('in_stock_only', checked)}
              />
              <label htmlFor="in-stock" className="text-sm">
                In Stock Only
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        Showing {sortedMaterials.length} of {materials.length} materials
      </div>

      {/* Materials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {sortedMaterials.map((material) => {
          const tier = PACKAGE_TIERS[material.package_tier]
          const isSelected = selectedMaterials.has(material.id)
          const quantity = selectedMaterials.get(material.id)?.quantity || 1

          return (
            <Card
              key={material.id}
              className={cn(
                'group hover:shadow-lg transition-all cursor-pointer',
                isSelected && 'ring-2 ring-blue-500'
              )}
              onClick={() => {
                setSelectedMaterial(material)
                setShowDetailDialog(true)
              }}
            >
              <CardHeader className="pb-3">
                {/* Package Tier Badge */}
                <div className="flex items-center justify-between mb-2">
                  <Badge
                    className={cn(
                      'text-xs',
                      tier.bg_color,
                      tier.border_color
                    )}
                  >
                    {tier.name}
                  </Badge>

                  {/* Popularity */}
                  {material.popularity_score && material.popularity_score > 0 && (
                    <Tooltip>
                      <TooltipTrigger>
                        <div className="flex items-center space-x-1">
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <span className="text-xs">{material.popularity_score}</span>
                        </div>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Popularity Score</p>
                      </TooltipContent>
                    </Tooltip>
                  )}
                </div>

                {/* Material Images */}
                <div className="relative h-32 w-full mb-3 bg-gray-100 rounded-lg overflow-hidden">
                  {material.images && material.images.length > 0 ? (
                    <Image
                      src={material.images[0]}
                      alt={material.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                      placeholder="blur"
                      blurDataURL="/api/placeholder/300x200"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gray-200">
                      <Eye className="h-8 w-8 text-gray-400" />
                    </div>
                  )}

                  {/* View Gallery Badge */}
                  {material.images && material.images.length > 1 && (
                    <div className="absolute top-2 right-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
                      +{material.images.length - 1}
                    </div>
                  )}
                </div>

                <CardTitle className="text-lg">{material.name}</CardTitle>

                {/* Brand and Category */}
                <div className="flex items-center justify-between text-sm text-gray-600">
                  {material.brand && (
                    <span className="font-medium">{material.brand}</span>
                  )}
                  <span className="capitalize">{material.category}</span>
                </div>
              </CardHeader>

              <CardContent className="pt-0">
                {material.description && (
                  <CardDescription className="mb-3 line-clamp-2">
                    {material.description}
                  </CardDescription>
                )}

                {/* Specifications */}
                {material.specifications && Object.keys(material.specifications).length > 0 && (
                  <div className="mb-3">
                    <div className="flex flex-wrap gap-1">
                      {Object.entries(material.specifications).slice(0, 2).map(([key, value]) => (
                        <Badge key={key} variant="outline" className="text-xs">
                          {key}: {String(value)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Pricing */}
                {showPricing && (
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-2xl font-bold text-green-600">
                        {formatCurrency(material.price_per_unit)}
                      </span>
                      <span className="text-sm text-gray-500">
                        /{material.unit_type}
                      </span>
                    </div>

                  {material.warranty_years && material.warranty_years > 0 && (
                    <Badge variant="outline" className="text-xs">
                      {material.warranty_years} yrs
                    </Badge>
                  )}
                </div>
                )}

                {/* Stock Status */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <div className={cn(
                      'w-2 h-2 rounded-full',
                      material.in_stock ? 'bg-green-500' : 'bg-red-500'
                    )} />
                    <span className="text-sm">
                      {material.in_stock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>

                  {material.popularity_score && material.popularity_score > 5 && (
                    <Badge variant="secondary" className="text-xs">
                      Popular
                    </Badge>
                  )}
                </div>

                {/* Quantity Selector */}
                {allowQuantity && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">Qty:</span>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          if (quantity > 1) {
                            handleMaterialSelect(material, quantity - 1)
                          }
                        }}
                        disabled={quantity <= 1}
                      >
                        -
                      </Button>
                      <span className="w-8 text-center">{quantity}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleMaterialSelect(material, quantity + 1)
                        }}
                      >
                        +
                      </Button>
                    </div>
                  </div>
                )}

                {/* Add to Selection Button */}
                <Button
                  className="w-full"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleMaterialSelect(material, quantity)
                  }}
                >
                  {isSelected ? 'Update' : 'Add to Selection'}
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Material Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-3">
              {selectedMaterial && (
                <>
                  <Badge
                    className={cn(
                      'text-xs',
                      selectedMaterial && PACKAGE_TIERS[selectedMaterial.package_tier].bg_color,
                      selectedMaterial && PACKAGE_TIERS[selectedMaterial.package_tier].border_color
                    )}
                  >
                    {PACKAGE_TIERS[selectedMaterial.package_tier].name}
                  </Badge>
                  <span>{selectedMaterial.name}</span>
                </>
              )}
            </DialogTitle>
          </DialogHeader>

          {selectedMaterial && (
            <>
              <div className="space-y-6">
                {/* Image Gallery */}
                {selectedMaterial.images && selectedMaterial.images.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Product Images</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {getMaterialImages(selectedMaterial).map((image, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setCurrentImageIndex(index)
                          setShowGallery(true)
                        }}
                        className="relative aspect-square overflow-hidden rounded-lg"
                      >
                        <Image
                          src={image.url}
                          alt={image.alt}
                          fill
                          className="object-cover hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 hover:bg-opacity-30 transition-opacity duration-300 flex items-center justify-center">
                          <Eye className="h-6 w-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Product Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Brand</h3>
                    <p className="text-lg">{selectedMaterial.brand || 'Unbranded'}</p>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Category</h3>
                    <p className="text-lg capitalize">{selectedMaterial.category}</p>
                  </div>

                  {selectedMaterial.subcategory && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Subcategory</h3>
                      <p className="text-lg">{selectedMaterial.subcategory}</p>
                    </div>
                  )}

                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Unit Type</h3>
                    <p className="text-lg uppercase">{selectedMaterial.unit_type}</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Pricing</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Cost Price:</span>
                        <span className="font-semibold">
                          {formatCurrency(selectedMaterial.price_per_unit)}
                        </span>
                      </div>
                      {selectedMaterial.warranty_years && selectedMaterial.warranty_years > 0 && (
                        <div className="flex justify-between">
                          <span className="text-sm">Warranty:</span>
                          <span className="font-semibold">
                            {selectedMaterial.warranty_years} years
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium text-gray-500">Availability</h3>
                    <div className="flex items-center space-x-2">
                      <div className={cn(
                        'w-3 h-3 rounded-full',
                        selectedMaterial.in_stock ? 'bg-green-500' : 'bg-red-500'
                      )} />
                      <span className="font-medium">
                        {selectedMaterial.in_stock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                  </div>

                  {selectedMaterial.popularity_score && selectedMaterial.popularity_score > 0 && (
                    <div>
                      <h3 className="text-sm font-medium text-gray-500">Popularity</h3>
                      <div className="flex items-center space-x-2">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{selectedMaterial.popularity_score}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Description */}
              {selectedMaterial.description && (
                <div>
                  <h3 className="text-lg font-semibold mb-2">Description</h3>
                  <p className="text-gray-700 leading-relaxed">
                    {selectedMaterial.description}
                  </p>
                </div>
              )}

              {/* Specifications */}
              {selectedMaterial.specifications && Object.keys(selectedMaterial.specifications).length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Specifications</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <dl className="space-y-3">
                      {Object.entries(selectedMaterial.specifications).map(([key, value]) => (
                        <div key={key} className="grid grid-cols-2 gap-2 text-sm">
                          <dt className="font-medium text-gray-600 capitalize">{key}:</dt>
                          <dd className="text-gray-900">{String(value)}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex space-x-3">
                <Button
                  onClick={() => {
                    handleMaterialSelect(selectedMaterial, 1)
                    setShowDetailDialog(false)
                  }}
                  className="flex-1"
                >
                  Add to Selection
                </Button>
                <Button variant="outline" onClick={() => setShowDetailDialog(false)}>
                  Close
                </Button>
              </div>
              </div>
            </>
          </DialogContent>
        </Dialog>
      )}

      {/* Image Gallery Lightbox */}
      <LightboxGallery
        isOpen={showGallery}
        onOpenChange={setShowGallery}
        images={selectedMaterial ? getMaterialImages(selectedMaterial) : []}
        initialIndex={currentImageIndex}
        allowDownload
      />
      </div>
    </TooltipProvider>
  )
}