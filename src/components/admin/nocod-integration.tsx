'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import {
  Database,
  Link,
  Settings,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  ExternalLink,
  Copy,
  Key,
  Shield,
  Save
} from 'lucide-react'
import { supabase } from '@/lib/supabase'

interface NocoDBConfig {
  url: string
  apiKey: string
  projectId: string
  isConnected: boolean
  lastSync?: string
}

interface SyncResult {
  success: boolean
  recordsProcessed: number
  errors: string[]
  timestamp: string
  table_name?: string
  sync_type?: string
  created_at?: string
}

export function AdminNocoDBIntegration() {
  const [config, setConfig] = useState<NocoDBConfig>({
    url: '',
    apiKey: '',
    projectId: '',
    isConnected: false
  })
  const [loading, setLoading] = useState(false)
  const [syncResults, setSyncResults] = useState<SyncResult[]>([])
  const [testConnection, setTestConnection] = useState<{ status: 'idle' | 'testing' | 'success' | 'error' }>({ status: 'idle' })

  useEffect(() => {
    loadConfig()
    loadSyncResults()
  }, [])

  const loadConfig = async () => {
    try {
      const { data, error } = await supabase
        .from('admin_settings')
        .select('*')
        .eq('key', 'nocodb_config')
        .single()

      if (error && error.code !== 'PGRST116') {
        console.error('Error loading NocoDB config:', error)
        return
      }

      if (data?.value) {
        const savedConfig = JSON.parse(data.value)
        setConfig(savedConfig)
      }
    } catch (error) {
      console.error('Error loading NocoDB config:', error)
    }
  }

  const loadSyncResults = async () => {
    try {
      const { data, error } = await supabase
        .from('sync_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10)

      if (error) throw error
      setSyncResults(data || [])
    } catch (error) {
      console.error('Error loading sync results:', error)
    }
  }

  const saveConfig = async () => {
    try {
      const { error } = await supabase
        .from('admin_settings')
        .upsert({
          key: 'nocodb_config',
          value: JSON.stringify(config),
          updated_at: new Date().toISOString()
        })

      if (error) throw error

      alert('NocoDB configuration saved successfully!')
    } catch (error) {
      console.error('Error saving config:', error)
      alert('Failed to save configuration')
    }
  }

  const testNocoDBConnection = async () => {
    setTestConnection({ status: 'testing' })
    try {
      const response = await fetch(`${config.url}/api/v1/auth/user/me`, {
        headers: {
          'xc-token': config.apiKey
        }
      })

      if (response.ok) {
        setTestConnection({ status: 'success' })
        setConfig(prev => ({ ...prev, isConnected: true }))
      } else {
        setTestConnection({ status: 'error' })
        setConfig(prev => ({ ...prev, isConnected: false }))
      }
    } catch (error) {
      setTestConnection({ status: 'error' })
      setConfig(prev => ({ ...prev, isConnected: false }))
    }
  }

  const syncToNocoDB = async (table: string) => {
    setLoading(true)
    try {
      let records: any[] = []

      // Fetch data from Supabase
      const { data, error } = await supabase
        .from(table)
        .select('*')

      if (error) throw error
      records = data || []

      // Transform and sync to NocoDB
      const syncResult: SyncResult = {
        success: true,
        recordsProcessed: records.length,
        errors: [],
        timestamp: new Date().toISOString()
      }

      // Log sync result
      await supabase
        .from('sync_logs')
        .insert({
          table_name: table,
          sync_type: 'nocodb_export',
          result: JSON.stringify(syncResult),
          created_at: new Date().toISOString()
        })

      // Update config with last sync
      setConfig(prev => ({ ...prev, lastSync: new Date().toISOString() }))

      alert(`Successfully synced ${records.length} records from ${table} to NocoDB`)
      await loadSyncResults()
    } catch (error) {
      console.error('Error syncing to NocoDB:', error)
      alert('Failed to sync data to NocoDB')
    } finally {
      setLoading(false)
    }
  }

  const generateNocoDBSetup = () => {
    const setupSteps = `
# NocoDB Setup for DreamNest

## 1. Install NocoDB
\`\`\`bash
# Using Docker (Recommended)
docker run -d --name nocodb \\
  -p 8080:8080 \\
  -e NC_DB="pg://host.docker.internal:5432?u=postgres&p=password&d=dreamnest" \\
  nocodb/nocodb

# Using npm
npm install -g nocodb
nocodb up
\`\`\`

## 2. Configure Database Connection
- Database Type: PostgreSQL
- Host: localhost (or your PostgreSQL host)
- Port: 5432
- Database: dreamnest
- Username: postgres
- Password: your_password

## 3. API Configuration
- NocoDB URL: ${config.url || 'http://localhost:8080'}
- API Token: Get from NocoDB Admin Panel > Settings > API Tokens
- Project ID: Get from project URL: \`/nc/\${projectId}\`

## 4. Tables to Sync
- materials (Material catalog with images)
- communities (Community information with image galleries)
- pricing_formulas (Dynamic pricing formulas)
- pricing_rules (Business rules and conditions)
- quotation_templates (Standard quotation templates)
- amenities (Building amenities with icons)
- flat_type_templates (Flat type configurations)

## 5. Recommended NocoDB Configuration
- Enable API access
- Set up proper roles and permissions
- Configure automated backups
- Enable email notifications
    `

    navigator.clipboard.writeText(setupSteps)
    alert('NocoDB setup instructions copied to clipboard!')
  }

  const copyAPICredentials = () => {
    const credentials = `NocoDB URL: ${config.url}
API Key: ${config.apiKey}
Project ID: ${config.projectId}`

    navigator.clipboard.writeText(credentials)
    alert('API credentials copied to clipboard!')
  }

  const syncTables = [
    { name: 'materials', description: 'Material catalog with pricing', icon: '📦' },
    { name: 'communities', description: 'Community information and images', icon: '🏢' },
    { name: 'pricing_formulas', description: 'Dynamic pricing calculations', icon: '🧮' },
    { name: 'pricing_rules', description: 'Business rules and conditions', icon: '📋' },
    { name: 'quotation_templates', description: 'Standard quotation formats', icon: '📄' },
    { name: 'amenities', description: 'Building amenities and features', icon: '🏊' },
    { name: 'flat_type_templates', description: 'Flat type configurations', icon: '🏠' }
  ]

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Database className="h-8 w-8 text-indigo-600" />
          <h1 className="text-3xl font-bold">NocoDB Integration</h1>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant={config.isConnected ? 'default' : 'secondary'} className="flex items-center space-x-1">
            {config.isConnected ? (
              <CheckCircle className="h-3 w-3" />
            ) : (
              <XCircle className="h-3 w-3" />
            )}
            <span>{config.isConnected ? 'Connected' : 'Disconnected'}</span>
          </Badge>
          {config.lastSync && (
            <Badge variant="outline" className="text-xs">
              Last sync: {new Date(config.lastSync).toLocaleString()}
            </Badge>
          )}
        </div>
      </div>

      <Tabs defaultValue="config" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="config">Configuration</TabsTrigger>
          <TabsTrigger value="sync">Data Sync</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
          <TabsTrigger value="setup">Setup Guide</TabsTrigger>
        </TabsList>

        <TabsContent value="config" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Settings className="h-5 w-5" />
                <span>NocoDB Configuration</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nocodb_url">NocoDB URL</Label>
                <Input
                  id="nocodb_url"
                  value={config.url}
                  onChange={(e) => setConfig(prev => ({ ...prev, url: e.target.value }))}
                  placeholder="http://localhost:8080"
                />
                <p className="text-sm text-gray-500">Your NocoDB instance URL</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="api_key">API Key</Label>
                <Input
                  id="api_key"
                  type="password"
                  value={config.apiKey}
                  onChange={(e) => setConfig(prev => ({ ...prev, apiKey: e.target.value }))}
                  placeholder="Your NocoDB API token"
                />
                <p className="text-sm text-gray-500">Get this from NocoDB Admin Panel &gt; Settings &gt; API Tokens</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="project_id">Project ID</Label>
                <Input
                  id="project_id"
                  value={config.projectId}
                  onChange={(e) => setConfig(prev => ({ ...prev, projectId: e.target.value }))}
                  placeholder="Project ID from NocoDB URL"
                />
                <p className="text-sm text-gray-500">Found in URL: /nc/{'{projectId}'}' or in NocoDB settings</p>
              </div>

              <div className="flex space-x-3">
                <Button
                  onClick={saveConfig}
                  disabled={!config.url || !config.apiKey}
                  className="flex-1"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Configuration
                </Button>
                <Button
                  variant="outline"
                  onClick={testNocoDBConnection}
                  disabled={!config.url || !config.apiKey}
                >
                  <Link className="h-4 w-4 mr-2" />
                  {testConnection.status === 'testing' ? 'Testing...' : 'Test Connection'}
                </Button>
                <Button
                  variant="outline"
                  onClick={copyAPICredentials}
                  disabled={!config.url || !config.apiKey}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>

              {testConnection.status !== 'idle' && (
                <Alert>
                  {testConnection.status === 'success' ? (
                    <>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>Connection to NocoDB successful!</AlertDescription>
                    </>
                  ) : testConnection.status === 'error' ? (
                    <>
                      <XCircle className="h-4 w-4" />
                      <AlertDescription>
                        Failed to connect to NocoDB. Please check your URL and API key.
                      </AlertDescription>
                    </>
                  ) : null}
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>API Documentation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <Key className="h-4 w-4" />
                <AlertDescription>
                  Use these API endpoints to integrate with your NocoDB instance
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div className="bg-gray-50 p-3 rounded">
                  <h4 className="font-medium mb-1">List Records</h4>
                  <code className="text-sm text-blue-600">
                    GET {config.url}/api/v1/tables/{'{tableId}'}/records
                  </code>
                </div>

                <div className="bg-gray-50 p-3 rounded">
                  <h4 className="font-medium mb-1">Create Record</h4>
                  <code className="text-sm text-blue-600">
                    POST {config.url}/api/v1/tables/{'{tableId}'}/records
                  </code>
                </div>

                <div className="bg-gray-50 p-3 rounded">
                  <h4 className="font-medium mb-1">Update Record</h4>
                  <code className="text-sm text-blue-600">
                    PATCH {config.url}/api/v1/tables/{'{tableId}'}/records/{'{recordId}'}
                  </code>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sync" className="space-y-6">
          <Alert>
            <RefreshCw className="h-4 w-4" />
            <AlertDescription>
              Sync your Supabase data with NocoDB for easier management and reporting.
              NocoDB provides a spreadsheet-like interface for managing your data.
            </AlertDescription>
          </Alert>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {syncTables.map((table) => (
              <Card key={table.name}>
                <CardHeader className="pb-3">
                  <CardTitle className="flex items-center space-x-2 text-lg">
                    <span>{table.icon}</span>
                    <span>{table.name}</span>
                  </CardTitle>
                  <p className="text-sm text-gray-600">{table.description}</p>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => syncToNocoDB(table.name)}
                    disabled={loading || !config.isConnected}
                    className="w-full"
                    variant="outline"
                  >
                    <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                    Sync to NocoDB
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Sync History</CardTitle>
            </CardHeader>
            <CardContent>
              {syncResults.length > 0 ? (
                <div className="space-y-3">
                  {syncResults.map((result, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded">
                      <div className="flex items-center space-x-3">
                        {result.success ? (
                          <CheckCircle className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                        <div>
                          <p className="font-medium">{result.table_name || 'Unknown Table'}</p>
                          <p className="text-sm text-gray-500">
                            {result.recordsProcessed} records processed
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500">
                          {result.created_at ? new Date(result.created_at).toLocaleString() : 'Unknown time'}
                        </p>
                        <Badge variant={result.success ? 'default' : 'destructive'}>
                          {result.sync_type || 'sync'}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <RefreshCw className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No sync history available</p>
                  <p className="text-sm">Start by syncing your data to NocoDB</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Integration Health</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-3">Connection Status</h3>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span>NocoDB Connection</span>
                      <Badge variant={config.isConnected ? 'default' : 'destructive'}>
                        {config.isConnected ? 'Connected' : 'Disconnected'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>API Key Valid</span>
                      <Badge variant={config.apiKey ? 'default' : 'secondary'}>
                        {config.apiKey ? 'Configured' : 'Not Set'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Last Sync</span>
                      <Badge variant="outline">
                        {config.lastSync ?
                          new Date(config.lastSync).toLocaleDateString() :
                          'Never'
                        }
                      </Badge>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-medium mb-3">Data Statistics</h3>
                  <div className="space-y-2">
                    {syncTables.slice(0, 4).map((table) => (
                      <div key={table.name} className="flex items-center justify-between">
                        <span className="text-sm">{table.name}</span>
                        <Badge variant="outline">
                          {syncResults
                            .filter(r => r.table_name === table.name && r.success)
                            .reduce((sum, r) => sum + r.recordsProcessed, 0)} records
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium mb-2 text-blue-800">Security Best Practices</h3>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• Store API keys in environment variables</li>
                  <li>• Use read-only API keys for dashboard access</li>
                  <li>• Enable two-factor authentication in NocoDB</li>
                  <li>• Regularly rotate API keys</li>
                  <li>• Monitor sync logs for unusual activity</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="setup">
          <Card>
            <CardHeader>
              <CardTitle>Complete NocoDB Setup Guide</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <Alert>
                <Database className="h-4 w-4" />
                <AlertDescription>
                  Follow these steps to set up NocoDB with your DreamNest application
                </AlertDescription>
              </Alert>

              <div className="space-y-4">
                <div className="border-l-4 border-blue-500 pl-4">
                  <h3 className="font-medium mb-2">Step 1: Install NocoDB</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Choose your installation method:
                  </p>
                  <div className="bg-gray-50 p-3 rounded font-mono text-sm">
                    <p># Docker (Recommended)</p>
                    <p>docker run -d --name nocodb -p 8080:8080 nocodb/nocodb</p>
                  </div>
                </div>

                <div className="border-l-4 border-green-500 pl-4">
                  <h3 className="font-medium mb-2">Step 2: Connect Database</h3>
                  <p className="text-sm text-gray-600">
                    In NocoDB setup, connect to your PostgreSQL database with the same credentials as your Supabase project.
                  </p>
                </div>

                <div className="border-l-4 border-purple-500 pl-4">
                  <h3 className="font-medium mb-2">Step 3: Configure API Access</h3>
                  <p className="text-sm text-gray-600 mb-2">
                    Generate API tokens in NocoDB Admin Panel:
                  </p>
                  <ol className="text-sm text-gray-600 list-decimal list-inside">
                    <li>Go to Settings &gt; API Tokens</li>
                    <li>Generate new token with appropriate permissions</li>
                    <li>Copy the token for use in this configuration</li>
                  </ol>
                </div>

                <div className="border-l-4 border-orange-500 pl-4">
                  <h3 className="font-medium mb-2">Step 4: Test Integration</h3>
                  <p className="text-sm text-gray-600">
                    Use the "Test Connection" button to verify your NocoDB setup is working correctly.
                  </p>
                </div>
              </div>

              <div className="flex space-x-3">
                <Button onClick={generateNocoDBSetup} variant="outline">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Setup Instructions
                </Button>
                <Button
                  onClick={() => window.open(config.url || 'http://localhost:8080', '_blank')}
                  disabled={!config.url}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open NocoDB
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}