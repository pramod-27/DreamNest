import { supabase } from './supabase'

export interface PricingVariables {
  material_cost?: number
  labor_cost?: number
  quantity?: number
  base_rate?: number
  markup_percentage?: number
  labor_percentage?: number
  gst_rate?: number
  discount_percentage?: number
  [key: string]: number | undefined
}

export interface PricingFormula {
  id: string
  name: string
  formula_type: string
  formula_expression: string
  variables: PricingVariables
  description: string
  is_active: boolean
  priority: number
}

export interface PricingRule {
  id: string
  name: string
  rule_type: string
  conditions: Record<string, any>
  actions: Record<string, any>
  is_active: boolean
  valid_from?: string
  valid_until?: string
}

export interface PricingResult {
  basePrice: number
  materialCost: number
  laborCost: number
  markupAmount: number
  discountAmount: number
  gstAmount: number
  totalPrice: number
  appliedFormulas: PricingFormula[]
  appliedRules: PricingRule[]
}

export interface MaterialPricing {
  costPrice: number
  retailPrice: number
  discountedPrice: number
  laborCost: number
  totalPrice: number
}

// Safe expression evaluation (no eval)
export function evaluateExpression(expression: string, variables: PricingVariables): number {
  try {
    // Replace variables in expression with actual values
    let processedExpression = expression

    Object.entries(variables).forEach(([key, value]) => {
      if (value !== undefined) {
        processedExpression = processedExpression.replace(
          new RegExp(`\\b${key}\\b`, 'g'),
          value.toString()
        )
      }
    })

    // Only allow mathematical operations and numbers
    if (!/^[0-9+\-*/().\s]+$/.test(processedExpression)) {
      console.warn('Invalid expression:', expression)
      return 0
    }

    // Use Function constructor with context isolation
    const func = new Function(`return ${processedExpression}`)
    const result = func()

    return typeof result === 'number' && !isNaN(result) ? result : 0
  } catch (error) {
    console.error('Error evaluating expression:', expression, error)
    return 0
  }
}

// Get all active pricing formulas
export async function getPricingFormulas(type?: string): Promise<PricingFormula[]> {
  try {
    let query = supabase
      .from('pricing_formulas')
      .select('*')
      .eq('is_active', true)
      .order('priority', { ascending: true })

    if (type) {
      query = query.eq('formula_type', type)
    }

    const { data, error } = await query

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching pricing formulas:', error)
    return []
  }
}

// Get all active pricing rules
export async function getPricingRules(type?: string): Promise<PricingRule[]> {
  try {
    let query = supabase
      .from('pricing_rules')
      .select('*')
      .eq('is_active', true)

    if (type) {
      query = query.eq('rule_type', type)
    }

    // Filter by validity dates
    query = query.or('valid_from.is.null,valid_from.lte.now()')
      .or('valid_until.is.null,valid_until.gte.now()')

    const { data, error } = await query

    if (error) throw error
    return data || []
  } catch (error) {
    console.error('Error fetching pricing rules:', error)
    return []
  }
}

// Apply pricing rules to material cost
export function applyPricingRules(
  basePrice: number,
  rules: PricingRule[],
  context: Record<string, any>
): { finalPrice: number; appliedRules: PricingRule[] } {
  let finalPrice = basePrice
  const appliedRules: PricingRule[] = []

  for (const rule of rules) {
    if (evaluateRuleConditions(rule.conditions, context)) {
      // Apply rule actions
      for (const [action, value] of Object.entries(rule.actions)) {
        switch (action) {
          case 'multiply':
            finalPrice *= parseFloat(value)
            break
          case 'add':
            finalPrice += parseFloat(value)
            break
          case 'subtract':
            finalPrice -= parseFloat(value)
            break
          case 'percentage':
            finalPrice = finalPrice * (parseFloat(value) / 100)
            break
          case 'override':
            finalPrice = parseFloat(value)
            break
        }
      }
      appliedRules.push(rule)
    }
  }

  return { finalPrice, appliedRules }
}

// Evaluate rule conditions
export function evaluateRuleConditions(
  conditions: Record<string, any>,
  context: Record<string, any>
): boolean {
  for (const [field, condition] of Object.entries(conditions)) {
    const contextValue = context[field]

    if (typeof condition === 'object' && condition !== null) {
      // Handle complex conditions
      if (condition.operator && condition.value !== undefined) {
        switch (condition.operator) {
          case 'equals':
            if (contextValue !== condition.value) return false
            break
          case 'greater_than':
            if (contextValue <= condition.value) return false
            break
          case 'less_than':
            if (contextValue >= condition.value) return false
            break
          case 'in':
            if (!Array.isArray(condition.value) || !condition.value.includes(contextValue)) return false
            break
          case 'between':
            if (!Array.isArray(condition.value) || condition.value.length !== 2) return false
            if (contextValue < condition.value[0] || contextValue > condition.value[1]) return false
            break
        }
      }
    } else {
      // Simple equality check
      if (contextValue !== condition) return false
    }
  }

  return true
}

// Calculate material pricing with formulas and rules
export async function calculateMaterialPricing(
  materialId: string,
  quantity: number,
  context: Record<string, any> = {}
): Promise<MaterialPricing> {
  try {
    // Get material details
    const { data: material, error: materialError } = await supabase
      .from('materials')
      .select('*')
      .eq('id', materialId)
      .single()

    if (materialError || !material) {
      throw new Error('Material not found')
    }

    // Get pricing formulas
    const formulas = await getPricingFormulas('material_markup')
    const rules = await getPricingRules('category_markup')

    // Calculate base cost
    const materialCost = material.price_per_unit * quantity

    // Apply formulas
    let retailPrice = materialCost
    const appliedFormulas: PricingFormula[] = []

    for (const formula of formulas) {
      const variables: PricingVariables = {
        material_cost: materialCost,
        cost_price: material.price_per_unit || material.price_per_unit,
        quantity,
        base_rate: material.price_per_unit,
        markup_percentage: 25, // Default markup
        ...context
      }

      // Add formula-specific variables
      Object.assign(variables, formula.variables)

      retailPrice = evaluateExpression(formula.formula_expression, variables)
      appliedFormulas.push(formula)
    }

    // Apply rules
    const ruleContext = {
      ...context,
      material_id: materialId,
      category: material.category,
      brand: material.brand,
      package_tier: material.package_tier,
      base_price: materialCost,
      quantity
    }

    const { finalPrice, appliedRules } = applyPricingRules(
      retailPrice,
      rules,
      ruleContext
    )

    // Calculate labor cost
    const laborFormulas = await getPricingFormulas('labor_calculation')
    let laborCost = 0

    for (const formula of laborFormulas) {
      const variables: PricingVariables = {
        material_cost: materialCost,
        labor_percentage: 15, // Default labor percentage
        ...context
      }

      Object.assign(variables, formula.variables)
      laborCost = evaluateExpression(formula.formula_expression, variables)
    }

    // Calculate discount
    const discountRules = await getPricingRules('quantity_discount')
    const { finalPrice: discountedPrice } = applyPricingRules(
      finalPrice,
      discountRules,
      { ...ruleContext, quantity }
    )

    return {
      costPrice: materialCost,
      retailPrice,
      discountedPrice,
      laborCost,
      totalPrice: discountedPrice + laborCost
    }
  } catch (error) {
    console.error('Error calculating material pricing:', error)
    throw error
  }
}

// Calculate quotation pricing
export async function calculateQuotationPricing(
  flatBasePrice: number,
  customizations: any[],
  addOns: any[],
  context: Record<string, any> = {}
): Promise<PricingResult> {
  try {
    // Get pricing formulas
    const formulas = await getPricingFormulas()
    const rules = await getPricingRules()

    let materialCost = 0
    let laborCost = 0
    const appliedFormulas: PricingFormula[] = []
    const appliedRules: PricingRule[] = []

    // Calculate material and labor costs from customizations
    for (const customization of customizations) {
      if (customization.materials) {
        for (const [category, materialSelection] of Object.entries(customization.materials)) {
          materialCost += materialSelection.total_cost || 0
          laborCost += materialSelection.labor_cost || 0
        }
      }
    }

    // Add-on costs
    const addOnCost = addOns.reduce((total, addOn) => total + (addOn.price || 0), 0)

    // Calculate subtotal
    let subtotal = flatBasePrice + materialCost + addOnCost + laborCost

    // Apply package pricing formulas
    const packageFormulas = formulas.filter(f => f.formula_type === 'package_pricing')
    for (const formula of packageFormulas) {
      const variables: PricingVariables = {
        base_rate: flatBasePrice / 1000, // Price per sqft
        material_cost: materialCost,
        subtotal,
        ...context
      }

      Object.assign(variables, formula.variables)
      subtotal = evaluateExpression(formula.formula_expression, variables)
      appliedFormulas.push(formula)
    }

    // Calculate GST
    let gstAmount = 0
    const gstFormulas = formulas.filter(f => f.formula_type === 'gst_calculation')
    for (const formula of gstFormulas) {
      const variables: PricingVariables = {
        total_amount: subtotal,
        subtotal,
        gst_rate: 18, // Default GST rate
        ...context
      }

      Object.assign(variables, formula.variables)
      gstAmount = evaluateExpression(formula.formula_expression, variables)
      appliedFormulas.push(formula)
    }

    // Apply discount rules
    const discountRules = rules.filter(r => r.rule_type === 'discount_rules')
    const { finalPrice: discountedSubtotal } = applyPricingRules(
      subtotal,
      discountRules,
      context
    )

    // Recalculate GST on discounted amount if needed
    if (discountedSubtotal !== subtotal) {
      for (const formula of gstFormulas) {
        const variables: PricingVariables = {
          total_amount: discountedSubtotal,
          gst_rate: 18,
          ...context
        }

        Object.assign(variables, formula.variables)
        gstAmount = evaluateExpression(formula.formula_expression, variables)
      }
    }

    const totalPrice = discountedSubtotal + gstAmount

    return {
      basePrice: flatBasePrice,
      materialCost,
      laborCost,
      markupAmount: subtotal - (flatBasePrice + materialCost + addOnCost),
      discountAmount: subtotal - discountedSubtotal,
      gstAmount,
      totalPrice,
      appliedFormulas,
      appliedRules
    }
  } catch (error) {
    console.error('Error calculating quotation pricing:', error)
    throw error
  }
}

// Get pricing breakdown for display
export function getPricingBreakdown(result: PricingResult): {
  basePrice: string
  materialCost: string
  laborCost: string
  markupAmount: string
  discountAmount: string
  subtotal: string
  gstAmount: string
  totalPrice: string
} {
  const subtotal = result.basePrice + result.materialCost + result.addOnsCost + result.laborCost

  return {
    basePrice: formatCurrency(result.basePrice),
    materialCost: formatCurrency(result.materialCost),
    laborCost: formatCurrency(result.laborCost),
    markupAmount: formatCurrency(result.markupAmount),
    discountAmount: formatCurrency(result.discountAmount),
    subtotal: formatCurrency(subtotal),
    gstAmount: formatCurrency(result.gstAmount),
    totalPrice: formatCurrency(result.totalPrice)
  }
}

// Format currency to Indian Rupees
function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

// Update pricing formula (admin function)
export async function updatePricingFormula(
  id: string,
  updates: Partial<PricingFormula>
): Promise<PricingFormula> {
  try {
    const { data, error } = await supabase
      .from('pricing_formulas')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error updating pricing formula:', error)
    throw error
  }
}

// Create new pricing formula (admin function)
export async function createPricingFormula(
  formula: Omit<PricingFormula, 'id' | 'created_at' | 'updated_at'>
): Promise<PricingFormula> {
  try {
    const { data, error } = await supabase
      .from('pricing_formulas')
      .insert({
        ...formula,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) throw error
    return data
  } catch (error) {
    console.error('Error creating pricing formula:', error)
    throw error
  }
}

// Test pricing formula
export function testPricingFormula(
  expression: string,
  variables: PricingVariables
): { result: number; isValid: boolean; error?: string } {
  try {
    const result = evaluateExpression(expression, variables)
    return { result, isValid: true }
  } catch (error) {
    return {
      result: 0,
      isValid: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }
  }
}

// Validate pricing formula syntax
export function validateFormulaSyntax(expression: string): {
  isValid: boolean
  error?: string
  suggestions?: string[]
} {
  const errors: string[] = []
  const suggestions: string[] = []

  // Check for dangerous functions
  const dangerousFunctions = ['eval', 'Function', 'setTimeout', 'setInterval']
  for (const func of dangerousFunctions) {
    if (expression.includes(func)) {
      errors.push(`Dangerous function '${func}' detected`)
    }
  }

  // Check for valid characters only
  if (!/^[0-9+\-*/().\s_a-zA-Z]+$/.test(expression)) {
    errors.push('Formula contains invalid characters')
    suggestions.push('Only use numbers, mathematical operators (+ - * /), and variable names')
  }

  // Check for balanced parentheses
  const openParens = (expression.match(/\(/g) || []).length
  const closeParens = (expression.match(/\)/g) || []).length
  if (openParens !== closeParens) {
    errors.push('Unbalanced parentheses')
    suggestions.push('Make sure all opening parentheses have matching closing parentheses')
  }

  // Test with sample variables
  const testVariables = {
    base_rate: 1000,
    markup_percentage: 25,
    quantity: 10,
    labor_percentage: 15
  }

  const testResult = testPricingFormula(expression, testVariables)
  if (!testResult.isValid) {
    errors.push(testResult.error || 'Formula evaluation failed')
  }

  if (errors.length > 0) {
    return { isValid: false, error: errors.join('; '), suggestions }
  }

  return { isValid: true }
}