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
import {
  Plus,
  Edit2,
  Trash2,
  Save,
  X,
  TestTube,
  AlertTriangle,
  CheckCircle,
  Calculator,
  Settings
} from 'lucide-react'
import {
  PricingFormula,
  PricingRule,
  PricingVariables,
  getPricingFormulas,
  getPricingRules,
  createPricingFormula,
  updatePricingFormula,
  testPricingFormula,
  validateFormulaSyntax
} from '@/lib/pricing-engine'

interface FormulaFormData {
  name: string
  formula_type: string
  formula_expression: string
  variables: PricingVariables
  description: string
  is_active: boolean
  priority: number
}

export function AdminPricingPanel() {
  const [formulas, setFormulas] = useState<PricingFormula[]>([])
  const [rules, setRules] = useState<PricingRule[]>([])
  const [loading, setLoading] = useState(true)
  const [editingFormula, setEditingFormula] = useState<string | null>(null)
  const [testingFormula, setTestingFormula] = useState<string | null>(null)
  const [testResult, setTestResult] = useState<{ result: number; isValid: boolean; error?: string } | null>(null)
  const [validationError, setValidationError] = useState<string>('')

  const [formData, setFormData] = useState<FormulaFormData>({
    name: '',
    formula_type: 'material_markup',
    formula_expression: '',
    variables: {},
    description: '',
    is_active: true,
    priority: 1
  })

  const [testVariables, setTestVariables] = useState<PricingVariables>({
    material_cost: 1000,
    labor_cost: 150,
    quantity: 10,
    base_rate: 500,
    markup_percentage: 25,
    gst_rate: 18
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [formulasData, rulesData] = await Promise.all([
        getPricingFormulas(),
        getPricingRules()
      ])
      setFormulas(formulasData)
      setRules(rulesData)
    } catch (error) {
      console.error('Error loading pricing data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateOrUpdate = async () => {
    // Validate formula syntax
    const validation = validateFormulaSyntax(formData.formula_expression)
    if (!validation.isValid) {
      setValidationError(validation.error || 'Formula syntax is invalid')
      return
    }

    try {
      if (editingFormula) {
        await updatePricingFormula(editingFormula, formData)
      } else {
        await createPricingFormula(formData)
      }

      await loadData()
      resetForm()
      setValidationError('')
    } catch (error) {
      setValidationError(error instanceof Error ? error.message : 'Error saving formula')
    }
  }

  const handleTest = async () => {
    if (!formData.formula_expression) return

    setTestingFormula(formData.formula_expression)
    const result = testPricingFormula(formData.formula_expression, testVariables)
    setTestResult(result)
    setTestingFormula(null)
  }

  const resetForm = () => {
    setFormData({
      name: '',
      formula_type: 'material_markup',
      formula_expression: '',
      variables: {},
      description: '',
      is_active: true,
      priority: 1
    })
    setEditingFormula(null)
    setTestResult(null)
    setValidationError('')
  }

  const startEdit = (formula: PricingFormula) => {
    setFormData({
      name: formula.name,
      formula_type: formula.formula_type,
      formula_expression: formula.formula_expression,
      variables: formula.variables,
      description: formula.description,
      is_active: formula.is_active,
      priority: formula.priority
    })
    setEditingFormula(formula.id)
  }

  const addVariable = (key: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      variables: {
        ...prev.variables,
        [key]: parseFloat(value) || 0
      }
    }))
  }

  const removeVariable = (key: string) => {
    setFormData(prev => {
      const newVars = { ...prev.variables }
      delete newVars[key]
      return { ...prev, variables: newVars }
    })
  }

  const formulaTypes = [
    { value: 'material_markup', label: 'Material Markup' },
    { value: 'labor_calculation', label: 'Labor Calculation' },
    { value: 'gst_calculation', label: 'GST Calculation' },
    { value: 'package_pricing', label: 'Package Pricing' },
    { value: 'discount_rules', label: 'Discount Rules' }
  ]

  const commonVariables = [
    { key: 'material_cost', label: 'Material Cost', default: 1000 },
    { key: 'labor_cost', label: 'Labor Cost', default: 150 },
    { key: 'quantity', label: 'Quantity', default: 10 },
    { key: 'base_rate', label: 'Base Rate', default: 500 },
    { key: 'markup_percentage', label: 'Markup %', default: 25 },
    { key: 'gst_rate', label: 'GST Rate', default: 18 },
    { key: 'discount_percentage', label: 'Discount %', default: 0 },
    { key: 'labor_percentage', label: 'Labor %', default: 15 }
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
          <Calculator className="h-8 w-8 text-blue-600" />
          <h1 className="text-3xl font-bold">Pricing Formula Admin</h1>
        </div>
        <Badge variant="outline" className="text-sm">
          {formulas.length} Active Formulas
        </Badge>
      </div>

      <Tabs defaultValue="formulas" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="formulas">Pricing Formulas</TabsTrigger>
          <TabsTrigger value="rules">Pricing Rules</TabsTrigger>
          <TabsTrigger value="test">Formula Testing</TabsTrigger>
        </TabsList>

        <TabsContent value="formulas" className="space-y-6">
          <div className="grid lg:grid-cols-2 gap-6">
            {/* Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {editingFormula ? 'Edit Formula' : 'Create New Formula'}
                  {editingFormula && (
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
                {validationError && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{validationError}</AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2">
                  <Label htmlFor="name">Formula Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="e.g., Standard Material Markup"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="type">Formula Type</Label>
                  <Select
                    value={formData.formula_type}
                    onValueChange={(value) => setFormData(prev => ({ ...prev, formula_type: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {formulaTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="expression">Formula Expression</Label>
                  <Textarea
                    id="expression"
                    value={formData.formula_expression}
                    onChange={(e) => {
                      setFormData(prev => ({ ...prev, formula_expression: e.target.value }))
                      setValidationError('')
                    }}
                    placeholder="e.g., material_cost * (1 + markup_percentage / 100)"
                    rows={3}
                  />
                  <p className="text-sm text-gray-500">
                    Use variables like: material_cost, quantity, markup_percentage, etc.
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Describe what this formula calculates..."
                    rows={2}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="active"
                      checked={formData.is_active}
                      onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                    />
                    <Label htmlFor="active">Active</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Label htmlFor="priority">Priority</Label>
                    <Input
                      id="priority"
                      type="number"
                      value={formData.priority}
                      onChange={(e) => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) || 1 }))}
                      className="w-20"
                    />
                  </div>
                </div>

                <div className="flex space-x-2">
                  <Button
                    onClick={handleCreateOrUpdate}
                    disabled={!formData.name || !formData.formula_expression}
                    className="flex-1"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {editingFormula ? 'Update' : 'Create'} Formula
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleTest}
                    disabled={!formData.formula_expression}
                  >
                    <TestTube className="h-4 w-4 mr-2" />
                    Test
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Formula List */}
            <Card>
              <CardHeader>
                <CardTitle>Existing Formulas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {formulas.map((formula) => (
                    <div
                      key={formula.id}
                      className="border rounded-lg p-4 space-y-2 hover:bg-gray-50"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-medium">{formula.name}</h3>
                          <Badge variant={formula.is_active ? 'default' : 'secondary'}>
                            {formula.formula_type}
                          </Badge>
                          {!formula.is_active && (
                            <Badge variant="outline">Inactive</Badge>
                          )}
                        </div>
                        <div className="flex space-x-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => startEdit(formula)}
                          >
                            <Edit2 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {/* TODO: Implement delete */}}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">{formula.description}</p>
                      <div className="bg-gray-100 p-2 rounded font-mono text-sm">
                        {formula.formula_expression}
                      </div>
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Priority: {formula.priority}</span>
                        <span>Variables: {Object.keys(formula.variables).length}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="rules">
          <Card>
            <CardHeader>
              <CardTitle>Pricing Rules Management</CardTitle>
            </CardHeader>
            <CardContent>
              <Alert>
                <Settings className="h-4 w-4" />
                <AlertDescription>
                  Pricing rules allow you to apply conditional logic based on material categories,
                  quantities, customer tiers, and more. This interface connects directly to NocoDB
                  for easy rule management.
                </AlertDescription>
              </Alert>

              <div className="mt-6 space-y-4">
                {rules.map((rule) => (
                  <div key={rule.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{rule.name}</h3>
                      <div className="flex items-center space-x-2">
                        <Badge variant={rule.is_active ? 'default' : 'secondary'}>
                          {rule.rule_type}
                        </Badge>
                        <Switch
                          checked={rule.is_active}
                          onCheckedChange={() => {/* TODO: Implement toggle */}}
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>Conditions:</strong>
                        <pre className="bg-gray-100 p-2 rounded mt-1 text-xs">
                          {JSON.stringify(rule.conditions, null, 2)}
                        </pre>
                      </div>
                      <div>
                        <strong>Actions:</strong>
                        <pre className="bg-gray-100 p-2 rounded mt-1 text-xs">
                          {JSON.stringify(rule.actions, null, 2)}
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="test">
          <Card>
            <CardHeader>
              <CardTitle>Formula Testing Lab</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Test Variables</h3>
                  {commonVariables.map((variable) => (
                    <div key={variable.key} className="flex items-center space-x-2">
                      <Label className="w-32">{variable.label}:</Label>
                      <Input
                        type="number"
                        value={testVariables[variable.key] || variable.default}
                        onChange={(e) => setTestVariables(prev => ({
                          ...prev,
                          [variable.key]: parseFloat(e.target.value) || 0
                        }))}
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Test Results</h3>
                  {testResult ? (
                    <div className={`p-4 rounded-lg ${
                      testResult.isValid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
                    }`}>
                      <div className="flex items-center space-x-2 mb-2">
                        {testResult.isValid ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <AlertTriangle className="h-5 w-5 text-red-600" />
                        )}
                        <span className="font-medium">
                          {testResult.isValid ? 'Valid Formula' : 'Invalid Formula'}
                        </span>
                      </div>
                      {testResult.isValid ? (
                        <p className="text-2xl font-bold text-green-700">
                          Result: {testResult.result.toFixed(2)}
                        </p>
                      ) : (
                        <p className="text-red-700">{testResult.error}</p>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-gray-500">Enter a formula and click Test to see results</p>
                    </div>
                  )}

                  {formData.formula_expression && (
                    <div className="space-y-2">
                      <Label>Current Formula:</Label>
                      <div className="bg-gray-100 p-3 rounded font-mono text-sm">
                        {formData.formula_expression}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}