'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Separator } from '@/components/ui/separator'
import { ImageGallery } from '@/components/ui/image-gallery'
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  Copy,
  Eye,
  Settings,
  FileText,
  Layers,
  Package
} from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { generateOptimizedUrls } from '@/lib/image-optimization'

interface QuotationTemplate {
  id: string
  name: string
  description: string
  flat_type: string
  base_price: number
  package_tier: 'basic' | 'moderate' | 'premium'
  inclusions: string[]
  exclusions: string[]
  terms_conditions: string
  validity_days: number
  is_active: boolean
  image_gallery?: string[]
  created_at: string
  updated_at: string
}

interface FlatTypeTemplate {
  id: string
  bhk_type: string
  carpet_area_min: number
  carpet_area_max: number
  typical_dimensions: string
  base_price_range: {
    min: number
    max: number
  }
  recommended_packages: string[]
  image_gallery: string[]
  description: string
}

export function AdminQuotationPanel() {
  const [templates, setTemplates] = useState<QuotationTemplate[]>([])
  const [flatTypeTemplates, setFlatTypeTemplates] = useState<FlatTypeTemplate[]>([])
  const [loading, setLoading] = useState(true)
  const [editingTemplate, setEditingTemplate] = useState<string | null>(null)
  const [previewTemplate, setPreviewTemplate] = useState<QuotationTemplate | null>(null)

  const [formData, setFormData] = useState<Omit<QuotationTemplate, 'id' | 'created_at' | 'updated_at'>>({
    name: '',
    description: '',
    flat_type: '1BHK',
    base_price: 0,
    package_tier: 'basic',
    inclusions: [],
    exclusions: [],
    terms_conditions: '',
    validity_days: 30,
    is_active: true,
    image_gallery: []
  })

  const [newInclusion, setNewInclusion] = useState('')
  const [newExclusion, setNewExclusion] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [templatesData, flatTypeTemplatesData] = await Promise.all([
        supabase.from('quotation_templates').select('*').order('created_at', { ascending: false }),
        supabase.from('flat_type_templates').select('*').order('bhk_type')
      ])

      if (templatesData.error) throw templatesData.error
      if (flatTypeTemplatesData.error) throw flatTypeTemplatesData.error

      setTemplates(templatesData.data || [])
      setFlatTypeTemplates(flatTypeTemplatesData.data || [])
    } catch (error) {
      console.error('Error loading quotation data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSaveTemplate = async () => {
    try {
      const templateData = {
        ...formData,
        updated_at: new Date().toISOString()
      }

      if (editingTemplate) {
        const { error } = await supabase
          .from('quotation_templates')
          .update(templateData)
          .eq('id', editingTemplate)

        if (error) throw error
      } else {
        const { error } = await supabase
          .from('quotation_templates')
          .insert({
            ...templateData,
            created_at: new Date().toISOString()
          })

        if (error) throw error
      }

      await loadData()
      resetForm()
    } catch (error) {
      console.error('Error saving template:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      flat_type: '1BHK',
      base_price: 0,
      package_tier: 'basic',
      inclusions: [],
      exclusions: [],
      terms_conditions: '',
      validity_days: 30,
      is_active: true,
      image_gallery: []
    })
    setEditingTemplate(null)
    setPreviewTemplate(null)
    setNewInclusion('')
    setNewExclusion('')
  }

  const startEdit = (template: QuotationTemplate) => {
    setFormData({
      name: template.name,
      description: template.description,
      flat_type: template.flat_type,
      base_price: template.base_price,
      package_tier: template.package_tier,
      inclusions: template.inclusions,
      exclusions: template.exclusions,
      terms_conditions: template.terms_conditions,
      validity_days: template.validity_days,
      is_active: template.is_active,
      image_gallery: template.image_gallery || []
    })
    setEditingTemplate(template.id)
  }

  const addInclusion = () => {
    if (newInclusion.trim()) {
      setFormData(prev => ({
        ...prev,
        inclusions: [...prev.inclusions, newInclusion.trim()]
      }))
      setNewInclusion('')
    }
  }

  const removeInclusion = (index: number) => {
    setFormData(prev => ({
      ...prev,
      inclusions: prev.inclusions.filter((_, i) => i !== index)
    }))
  }

  const addExclusion = () => {
    if (newExclusion.trim()) {
      setFormData(prev => ({
        ...prev,
        exclusions: [...prev.exclusions, newExclusion.trim()]
      }))
      setNewExclusion('')
    }
  }

  const removeExclusion = (index: number) => {
    setFormData(prev => ({
      ...prev,
      exclusions: prev.exclusions.filter((_, i) => i !== index)
    }))
  }

  const duplicateTemplate = async (template: QuotationTemplate) => {
    try {
      const { id, ...templateWithoutId } = template
      const duplicated = {
        ...templateWithoutId,
        name: `${template.name} (Copy)`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }

      const { error } = await supabase
        .from('quotation_templates')
        .insert(duplicated)

      if (error) throw error
      await loadData()
    } catch (error) {
      console.error('Error duplicating template:', error)
    }
  }

  const deleteTemplate = async (id: string) => {
    try {
      const { error } = await supabase
        .from('quotation_templates')
        .delete()
        .eq('id', id)

      if (error) throw error
      await loadData()
    } catch (error) {
      console.error('Error deleting template:', error)
    }
  }

  const flatTypes = ['1BHK', '2BHK', '3BHK', '4BHK', 'Studio', 'Penthouse']
  const packageTiers = [
    { value: 'basic', label: 'Basic', color: 'bg-gray-100 text-gray-800' },
    { value: 'moderate', label: 'Moderate', color: 'bg-blue-100 text-blue-800' },
    { value: 'premium', label: 'Premium', color: 'bg-purple-100 text-purple-800' }
  ]

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <FileText className="h-8 w-8 text-green-600" />
          <h1 className="text-3xl font-bold">Quotation Template Admin</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="text-sm">
            {templates.length} Templates
          </Badge>
          <Badge variant="outline" className="text-sm">
            {flatTypeTemplates.length} Flat Types
          </Badge>
        </div>
      </div>

      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="templates">Quotation Templates</TabsTrigger>
          <TabsTrigger value="flat-types">Flat Type Templates</TabsTrigger>
          <TabsTrigger value="preview">Template Preview</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Template Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {editingTemplate ? 'Edit Template' : 'Create New Template'}
                  {editingTemplate && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={resetForm}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Template Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g., Premium 2BHK Package"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="flat_type">Flat Type</Label>
                    <Select
                      value={formData.flat_type}
                      onValueChange={(value) => setFormData(prev => ({ ...prev, flat_type: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {flatTypes.map(type => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe this quotation template..."
                    rows={2}
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="base_price">Base Price (₹)</Label>
                    <Input
                      id="base_price"
                      type="number"
                      value={formData.base_price}
                      onChange={(e) => setFormData(prev => ({ ...prev, base_price: parseFloat(e.target.value) || 0 }))}
                      placeholder="2500000"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="validity_days">Validity (Days)</Label>
                    <Input
                      id="validity_days"
                      type="number"
                      value={formData.validity_days}
                      onChange={(e) => setFormData(prev => ({ ...prev, validity_days: parseInt(e.target.value) || 30 }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="package_tier">Package Tier</Label>
                  <Select
                    value={formData.package_tier}
                    onValueChange={(value: 'basic' | 'moderate' | 'premium') => setFormData(prev => ({ ...prev, package_tier: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {packageTiers.map(tier => (
                        <SelectItem key={tier.value} value={tier.value}>
                          {tier.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Inclusions */}
                <div className="space-y-2">
                  <Label>Inclusions</Label>
                  <div className="flex space-x-2">
                    <Input
                      value={newInclusion}
                      onChange={(e) => setNewInclusion(e.target.value)}
                      placeholder="Add inclusion item..."
                      onKeyPress={(e) => e.key === 'Enter' && addInclusion()}
                    />
                    <Button onClick={addInclusion} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-1">
                    {formData.inclusions.map((inclusion, index) => (
                      <div key={index} className="flex items-center justify-between bg-green-50 p-2 rounded">
                        <span className="text-sm">{inclusion}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeInclusion(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Exclusions */}
                <div className="space-y-2">
                  <Label>Exclusions</Label>
                  <div className="flex space-x-2">
                    <Input
                      value={newExclusion}
                      onChange={(e) => setNewExclusion(e.target.value)}
                      placeholder="Add exclusion item..."
                      onKeyPress={(e) => e.key === 'Enter' && addExclusion()}
                    />
                    <Button onClick={addExclusion} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="space-y-1">
                    {formData.exclusions.map((exclusion, index) => (
                      <div key={index} className="flex items-center justify-between bg-red-50 p-2 rounded">
                        <span className="text-sm">{exclusion}</span>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeExclusion(index)}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="terms_conditions">Terms & Conditions</Label>
                  <Textarea
                    id="terms_conditions"
                    value={formData.terms_conditions}
                    onChange={(e) => setFormData(prev => ({ ...prev, terms_conditions: e.target.value }))}
                    placeholder="Enter terms and conditions..."
                    rows={4}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                    />
                    <Label htmlFor="active">Active Template</Label>
                  </div>
                </div>

                <Button
                  onClick={handleSaveTemplate}
                  disabled={!formData.name || !formData.flat_type}
                  className="w-full"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {editingTemplate ? 'Update' : 'Create'} Template
                </Button>
              </CardContent>
            </Card>

            {/* Template List */}
            <Card>
              <CardHeader>
                <CardTitle>Existing Templates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {templates.map((template) => (
                    <div
                      key={template.id}
                      className="border rounded-lg p-4 space-y-2 hover:bg-gray-50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-medium">{template.name}</h3>
                          <Badge variant={template.is_active ? 'default' : 'secondary'}>
                            {template.flat_type}
                          </Badge>
                          <Badge
                            className={
                              template.package_tier === 'basic' ? 'bg-gray-100 text-gray-800' :
                              template.package_tier === 'moderate' ? 'bg-blue-100 text-blue-800' :
                              'bg-purple-100 text-purple-800'
                            }
                          >
                            {template.package_tier}
                          </Badge>
                          {!template.is_active && (
                            <Badge variant="outline">Inactive</Badge>
                          )}
                        </div>
                        <div className="flex space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setPreviewTemplate(template)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => duplicateTemplate(template)}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => startEdit(template)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => deleteTemplate(template.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">{template.description}</p>
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">₹{template.base_price.toLocaleString('en-IN')}</span>
                        <span className="text-gray-500">Valid for {template.validity_days} days</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {template.inclusions.length} inclusions, {template.exclusions.length} exclusions
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="flat-types">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Layers className="h-5 w-5" />
                <span>Flat Type Templates</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Alert>
                <Package className="h-4 w-4" />
                <AlertDescription>
                  Flat type templates define standard configurations for different BHK types.
                  These templates help users understand what's included in each flat type and
                  provide standardized pricing ranges. All data is managed through NocoDB.
                </AlertDescription>
              </Alert>

              <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {flatTypeTemplates.map((flatType) => (
                  <Card key={flatType.id} className="border-2">
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg">{flatType.bhk_type}</CardTitle>
                      <p className="text-sm text-gray-600">{flatType.description}</p>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <Label className="text-xs font-medium">Carpet Area</Label>
                        <p className="text-sm">
                          {flatType.carpet_area_min} - {flatType.carpet_area_max} sq ft
                        </p>
                      </div>

                      <div>
                        <Label className="text-xs font-medium">Dimensions</Label>
                        <p className="text-sm">{flatType.typical_dimensions}</p>
                      </div>

                      <div>
                        <Label className="text-xs font-medium">Price Range</Label>
                        <p className="text-sm font-medium">
                          ₹{flatType.base_price_range.min.toLocaleString('en-IN')} -
                          ₹{flatType.base_price_range.max.toLocaleString('en-IN')}
                        </p>
                      </div>

                      <div>
                        <Label className="text-xs font-medium">Recommended Packages</Label>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {flatType.recommended_packages.map((pkg, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {pkg}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {flatType.image_gallery && flatType.image_gallery.length > 0 && (
                        <div>
                          <Label className="text-xs font-medium">Images</Label>
                          <p className="text-xs text-gray-500">
                            {flatType.image_gallery.length} images available
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preview">
          {previewTemplate ? (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Template Preview: {previewTemplate.name}</span>
                  <Button
                    variant="outline"
                    onClick={() => setPreviewTemplate(null)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Template Header */}
                <div className="border-b pb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-2xl font-bold">{previewTemplate.name}</h2>
                    <div className="flex items-center space-x-2">
                      <Badge variant={previewTemplate.is_active ? 'default' : 'secondary'}>
                        {previewTemplate.flat_type}
                      </Badge>
                      <Badge
                        className={
                          previewTemplate.package_tier === 'basic' ? 'bg-gray-100 text-gray-800' :
                          previewTemplate.package_tier === 'moderate' ? 'bg-blue-100 text-blue-800' :
                          'bg-purple-100 text-purple-800'
                        }
                      >
                        {previewTemplate.package_tier} Package
                      </Badge>
                    </div>
                  </div>
                  <p className="text-gray-600">{previewTemplate.description}</p>
                </div>

                {/* Pricing Section */}
                <div className="bg-green-50 p-6 rounded-lg">
                  <h3 className="text-lg font-semibold mb-2">Base Price</h3>
                  <p className="text-3xl font-bold text-green-700">
                    ₹{previewTemplate.base_price.toLocaleString('en-IN')}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Valid for {previewTemplate.validity_days} days from quotation date
                  </p>
                </div>

                {/* Inclusions */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-green-700">What's Included</h3>
                  <div className="grid md:grid-cols-2 gap-2">
                    {previewTemplate.inclusions.map((inclusion, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm">{inclusion}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Exclusions */}
                <div>
                  <h3 className="text-lg font-semibold mb-3 text-red-700">What's Not Included</h3>
                  <div className="grid md:grid-cols-2 gap-2">
                    {previewTemplate.exclusions.map((exclusion, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                        <span className="text-sm">{exclusion}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Terms & Conditions */}
                {previewTemplate.terms_conditions && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Terms & Conditions</h3>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <pre className="text-sm whitespace-pre-wrap">
                          {previewTemplate.terms_conditions}
                        </pre>
                      </div>
                    </div>
                  </>
                )}

                {/* Image Gallery */}
                {previewTemplate.image_gallery && previewTemplate.image_gallery.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="text-lg font-semibold mb-3">Template Images</h3>
                      <div className="text-sm text-gray-600 mb-3">
                        {previewTemplate.image_gallery.length} images available
                      </div>
                      {/* Image gallery component would go here */}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Select a template to preview</p>
                  <p className="text-sm text-gray-400">Click the eye icon on any template</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}