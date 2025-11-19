'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { LightboxGallery } from '@/components/ui/image-gallery'
import { generateOptimizedUrls } from '@/lib/image-optimization'
import { supabase } from '@/lib/supabase'
import {
  Bed,
  Bath,
  Square,
  Home,
  MapPin,
  Car,
  Users,
  Trees,
  Star,
  Filter,
  Grid,
  List,
  Heart,
  Share2,
  Eye,
  Camera
} from 'lucide-react'

interface FlatType {
  id: string
  bhk_type: string
  name: string
  description: string
  carpet_area_min: number
  carpet_area_max: number
  typical_dimensions: string
  bedrooms: number
  bathrooms: number
  balconies: number
  parking_spaces: number
  base_price_range: {
    min: number
    max: number
  }
  recommended_packages: string[]
  amenities: string[]
  image_gallery: string[]
  features: {
    ventilation: boolean
    natural_light: boolean
    corner_flat: boolean
    park_facing: boolean
    road_facing: boolean
  }
  popularity_score: number
  is_available: boolean
}

interface Community {
  id: string
  name: string
  location: string
  total_flats: number
  available_flats: number
  amenities: string[]
  image_gallery: string[]
}

export function FlatTypeShowcase() {
  const [flatTypes, setFlatTypes] = useState<FlatType[]>([])
  const [communities, setCommunities] = useState<Community[]>([])
  const [selectedBHK, setSelectedBHK] = useState<string>('all')
  const [selectedCommunity, setSelectedCommunity] = useState<string>('all')
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 10000000])
  const [sortBy, setSortBy] = useState<string>('popularity')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [selectedFlat, setSelectedFlat] = useState<FlatType | null>(null)
  const [showGallery, setShowGallery] = useState(false)
  const [loading, setLoading] = useState(true)
  const [favorites, setFavorites] = useState<string[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [flatTypesData, communitiesData] = await Promise.all([
        supabase
          .from('flat_type_templates')
          .select('*')
          .eq('is_active', true)
          .order('popularity_score', { ascending: false }),
        supabase
          .from('communities')
          .select('id, name, location, total_flats, available_flats, amenities, image_gallery')
          .eq('is_active', true)
      ])

      if (flatTypesData.error) throw flatTypesData.error
      if (communitiesData.error) throw communitiesData.error

      setFlatTypes(flatTypesData.data || [])
      setCommunities(communitiesData.data || [])
    } catch (error) {
      console.error('Error loading flat types:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredFlats = flatTypes
    .filter(flat => {
      const matchesBHK = selectedBHK === 'all' || flat.bhk_type === selectedBHK
      const matchesPrice = flat.base_price_range.min >= priceRange[0] && flat.base_price_range.max <= priceRange[1]
      return matchesBHK && matchesPrice
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'price_low':
          return a.base_price_range.min - b.base_price_range.min
        case 'price_high':
          return b.base_price_range.max - a.base_price_range.max
        case 'area':
          return b.carpet_area_max - a.carpet_area_max
        case 'popularity':
        default:
          return b.popularity_score - a.popularity_score
      }
    })

  const toggleFavorite = (flatId: string) => {
    setFavorites(prev =>
      prev.includes(flatId)
        ? prev.filter(id => id !== flatId)
        : [...prev, flatId]
    )
  }

  const openGallery = (flat: FlatType) => {
    setSelectedFlat(flat)
    setShowGallery(true)
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(price)
  }

  const getBHKIcon = (bhk: string) => {
    switch (bhk) {
      case '1BHK': return '🏠'
      case '2BHK': return '🏡'
      case '3BHK': return '🏢'
      case '4BHK': return '🏘️'
      case 'Studio': return '🏠'
      case 'Penthouse': return '🌟'
      default: return '🏠'
    }
  }

  const getPackageBadgeColor = (packageTier: string) => {
    switch (packageTier) {
      case 'basic': return 'bg-gray-100 text-gray-800'
      case 'moderate': return 'bg-blue-100 text-blue-800'
      case 'premium': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const bhkOptions = [
    { value: 'all', label: 'All Types' },
    { value: '1BHK', label: '1BHK' },
    { value: '2BHK', label: '2BHK' },
    { value: '3BHK', label: '3BHK' },
    { value: '4BHK', label: '4BHK' },
    { value: 'Studio', label: 'Studio' },
    { value: 'Penthouse', label: 'Penthouse' }
  ]

  const sortOptions = [
    { value: 'popularity', label: 'Most Popular' },
    { value: 'price_low', label: 'Price: Low to High' },
    { value: 'price_high', label: 'Price: High to Low' },
    { value: 'area', label: 'Carpet Area' }
  ]

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Explore Our Flat Types</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Discover the perfect home with our wide range of flat types designed to suit every lifestyle and budget
        </p>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filter & Sort</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Flat Type</label>
              <Select value={selectedBHK} onValueChange={setSelectedBHK}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {bhkOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Price Range</label>
              <div className="flex space-x-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={priceRange[0]}
                  onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                />
                <Input
                  type="number"
                  placeholder="Max"
                  value={priceRange[1]}
                  onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 10000000])}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Sort By</label>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sortOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">View Mode</label>
              <div className="flex space-x-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-end">
              <Badge variant="outline" className="text-sm">
                {filteredFlats.length} flats found
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results */}
      {viewMode === 'grid' ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFlats.map((flat) => (
            <Card key={flat.id} className="group hover:shadow-lg transition-all duration-300">
              {/* Image */}
              <div className="relative">
                {flat.image_gallery && flat.image_gallery.length > 0 ? (
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={flat.image_gallery[0]}
                      alt={flat.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-2 right-2 flex space-x-1">
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => toggleFavorite(flat.id)}
                        className="bg-white/80 hover:bg-white"
                      >
                        <Heart className={`h-4 w-4 ${favorites.includes(flat.id) ? 'fill-red-500 text-red-500' : ''}`} />
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => openGallery(flat)}
                        className="bg-white/80 hover:bg-white"
                      >
                        <Camera className="h-4 w-4" />
                      </Button>
                    </div>
                    {flat.image_gallery.length > 1 && (
                      <div className="absolute bottom-2 left-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                        {flat.image_gallery.length} photos
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-48 bg-gray-100 flex items-center justify-center">
                    <Camera className="h-12 w-12 text-gray-400" />
                  </div>
                )}

                {/* BHK Badge */}
                <div className="absolute top-2 left-2">
                  <Badge className="bg-white/90 text-black">
                    {getBHKIcon(flat.bhk_type)} {flat.bhk_type}
                  </Badge>
                </div>

                {/* Availability Badge */}
                <div className="absolute bottom-2 right-2">
                  <Badge variant={flat.is_available ? 'default' : 'secondary'}>
                    {flat.is_available ? 'Available' : 'Sold Out'}
                  </Badge>
                </div>
              </div>

              <CardContent className="p-4 space-y-3">
                {/* Title and Price */}
                <div>
                  <h3 className="font-semibold text-lg">{flat.name}</h3>
                  <p className="text-gray-600 text-sm">{flat.description}</p>
                </div>

                {/* Price Range */}
                <div>
                  <p className="text-xl font-bold text-green-600">
                    {formatPrice(flat.base_price_range.min)} - {formatPrice(flat.base_price_range.max)}
                  </p>
                  <p className="text-sm text-gray-500">Base price range</p>
                </div>

                {/* Key Features */}
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="flex items-center space-x-1">
                    <Square className="h-4 w-4 text-gray-500" />
                    <span>{flat.carpet_area_min} - {flat.carpet_area_max} sq ft</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Bed className="h-4 w-4 text-gray-500" />
                    <span>{flat.bedrooms} Bedrooms</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Bath className="h-4 w-4 text-gray-500" />
                    <span>{flat.bathrooms} Bathrooms</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Car className="h-4 w-4 text-gray-500" />
                    <span>{flat.parking_spaces} Parking</span>
                  </div>
                </div>

                {/* Features */}
                <div className="flex flex-wrap gap-1">
                  {flat.features.ventilation && (
                    <Badge variant="outline" className="text-xs">Good Ventilation</Badge>
                  )}
                  {flat.features.natural_light && (
                    <Badge variant="outline" className="text-xs">Natural Light</Badge>
                  )}
                  {flat.features.park_facing && (
                    <Badge variant="outline" className="text-xs">Park Facing</Badge>
                  )}
                  {flat.features.corner_flat && (
                    <Badge variant="outline" className="text-xs">Corner Unit</Badge>
                  )}
                </div>

                {/* Recommended Packages */}
                {flat.recommended_packages.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-1">Recommended Packages:</p>
                    <div className="flex flex-wrap gap-1">
                      {flat.recommended_packages.map((pkg, index) => (
                        <Badge
                          key={index}
                          variant="outline"
                          className={getPackageBadgeColor(pkg)}
                        >
                          {pkg}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <Button className="flex-1" size="sm">
                    View Details
                  </Button>
                  <Button variant="outline" size="sm">
                    <Eye className="h-4 w-4 mr-1" />
                    Tour
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {filteredFlats.map((flat) => (
            <Card key={flat.id} className="p-6">
              <div className="grid md:grid-cols-4 gap-6">
                {/* Image */}
                <div className="md:col-span-1">
                  {flat.image_gallery && flat.image_gallery.length > 0 ? (
                    <div className="relative h-48 rounded-lg overflow-hidden">
                      <img
                        src={flat.image_gallery[0]}
                        alt={flat.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2">
                        <Badge className="bg-white/90 text-black">
                          {getBHKIcon(flat.bhk_type)} {flat.bhk_type}
                        </Badge>
                      </div>
                    </div>
                  ) : (
                    <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Camera className="h-12 w-12 text-gray-400" />
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="md:col-span-3 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-xl font-semibold">{flat.name}</h3>
                      <p className="text-gray-600">{flat.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-green-600">
                        {formatPrice(flat.base_price_range.min)} - {formatPrice(flat.base_price_range.max)}
                      </p>
                      <p className="text-sm text-gray-500">Base price range</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="flex items-center space-x-2">
                      <Square className="h-5 w-5 text-gray-500" />
                      <div>
                        <p className="font-medium">{flat.carpet_area_min} - {flat.carpet_area_max}</p>
                        <p className="text-xs text-gray-500">sq ft</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Bed className="h-5 w-5 text-gray-500" />
                      <div>
                        <p className="font-medium">{flat.bedrooms}</p>
                        <p className="text-xs text-gray-500">Bedrooms</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Bath className="h-5 w-5 text-gray-500" />
                      <div>
                        <p className="font-medium">{flat.bathrooms}</p>
                        <p className="text-xs text-gray-500">Bathrooms</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Car className="h-5 w-5 text-gray-500" />
                      <div>
                        <p className="font-medium">{flat.parking_spaces}</p>
                        <p className="text-xs text-gray-500">Parking</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {flat.features.ventilation && (
                        <Badge variant="outline">Good Ventilation</Badge>
                      )}
                      {flat.features.natural_light && (
                        <Badge variant="outline">Natural Light</Badge>
                      )}
                      {flat.features.park_facing && (
                        <Badge variant="outline">Park Facing</Badge>
                      )}
                      {flat.features.corner_flat && (
                        <Badge variant="outline">Corner Unit</Badge>
                      )}
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => openGallery(flat)}
                        disabled={!flat.image_gallery?.length}
                      >
                        <Camera className="h-4 w-4 mr-1" />
                        {flat.image_gallery?.length || 0} Photos
                      </Button>
                      <Button>
                        View Details
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Image Gallery Modal */}
      {showGallery && selectedFlat && (
        <LightboxGallery
          images={selectedFlat.image_gallery?.map(url => ({
            url,
            alt: `${selectedFlat.name} - Image`,
            title: selectedFlat.name,
            description: selectedFlat.description
          })) || []}
          isOpen={showGallery}
          onOpenChange={setShowGallery}
          initialIndex={0}
          allowDownload={true}
          allowShare={true}
        />
      )}

      {/* No Results */}
      {filteredFlats.length === 0 && !loading && (
        <div className="text-center py-12">
          <Home className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-600 mb-2">No flats found</h3>
          <p className="text-gray-500 mb-4">Try adjusting your filters to see more results</p>
          <Button onClick={() => {
            setSelectedBHK('all')
            setPriceRange([0, 10000000])
            setSortBy('popularity')
          }}>
            Reset Filters
          </Button>
        </div>
      )}
    </div>
  )
}