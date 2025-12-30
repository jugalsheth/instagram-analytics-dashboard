'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/components/ui/use-toast'
import { testConnection, fetchInstagramProfile } from '@/lib/instagram'
import { Loader2, CheckCircle2, ExternalLink, AlertCircle, Instagram } from 'lucide-react'
import { motion } from 'framer-motion'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export default function SetupPage() {
  const router = useRouter()
  const { toast } = useToast()
  const { credentials, setCredentials, setProfile } = useAppStore()
  
  const [accessToken, setAccessToken] = useState(credentials.accessToken || '')
  const [userId, setUserId] = useState(credentials.userId || '')
  const [isTesting, setIsTesting] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [step, setStep] = useState(1)

  const handleTestConnection = async () => {
    if (!accessToken || !userId) {
      toast({
        title: 'Error',
        description: 'Please enter both Access Token and User ID',
        variant: 'destructive',
      })
      return
    }

    setIsTesting(true)
    try {
      const isValid = await testConnection(accessToken, userId)
      if (isValid) {
        toast({
          title: 'Success',
          description: 'Connection test successful!',
        })
      } else {
        toast({
          title: 'Error',
          description: 'Connection test failed. Please check your credentials.',
          variant: 'destructive',
        })
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Connection test failed',
        variant: 'destructive',
      })
    } finally {
      setIsTesting(false)
    }
  }

  const handleConnect = async () => {
    if (!accessToken || !userId) {
      toast({
        title: 'Error',
        description: 'Please enter both Access Token and User ID',
        variant: 'destructive',
      })
      return
    }

    setIsConnecting(true)
    try {
      const profile = await fetchInstagramProfile(accessToken, userId)
      setCredentials({
        accessToken,
        userId,
        username: profile.username,
      })
      setProfile(profile)
      
      toast({
        title: 'Connected!',
        description: `Successfully connected to @${profile.username}`,
      })
      
      router.push('/dashboard')
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to connect. Please check your credentials.',
        variant: 'destructive',
      })
    } finally {
      setIsConnecting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-pink-50 dark:from-slate-950 dark:via-purple-950 dark:to-pink-950">
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="instagram-gradient p-3 rounded-2xl">
              <Instagram className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl font-bold">Setup Instagram Connection</h1>
          </div>
          <p className="text-muted-foreground">
            Connect your Instagram Business account to start tracking analytics
          </p>
        </motion.div>

        <div className="space-y-6">
          {/* Step 1: Instructions */}
          <Card className="border-2">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <span className="instagram-gradient w-8 h-8 rounded-full flex items-center justify-center text-white font-bold">
                    1
                  </span>
                  Get Your Instagram Access Token
                </CardTitle>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      View Guide <ExternalLink className="w-4 h-4 ml-2" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle>How to Get Instagram Access Token</DialogTitle>
                      <DialogDescription>
                        Follow these steps to connect your Instagram Business account
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 mt-4">
                      <div className="space-y-2">
                        <h3 className="font-semibold">Step 1: Create a Facebook App</h3>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground ml-4">
                          <li>Go to <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener noreferrer" className="text-primary underline">Facebook Developers</a></li>
                          <li>Click &quot;Create App&quot; and select &quot;Business&quot; type</li>
                          <li>Fill in your app details and create the app</li>
                        </ol>
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-semibold">Step 2: Add Instagram Basic Display</h3>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground ml-4">
                          <li>In your app dashboard, go to &quot;Add Products&quot;</li>
                          <li>Find &quot;Instagram Basic Display&quot; and click &quot;Set Up&quot;</li>
                          <li>Configure OAuth redirect URIs</li>
                        </ol>
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-semibold">Step 3: Create an Instagram App</h3>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground ml-4">
                          <li>Go to &quot;Products&quot; → &quot;Instagram&quot; → &quot;Basic Display&quot;</li>
                          <li>Add Instagram Testers (your account)</li>
                          <li>Get your User ID from the API endpoint</li>
                        </ol>
                      </div>
                      <div className="space-y-2">
                        <h3 className="font-semibold">Step 4: Get Access Token</h3>
                        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground ml-4">
                          <li>Use the OAuth flow to generate a token</li>
                          <li>Or use Graph API Explorer to generate a token</li>
                          <li>Make sure your account is a Business or Creator account</li>
                        </ol>
                      </div>
                      <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                        <div className="flex gap-2">
                          <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                          <div className="text-sm">
                            <strong className="text-yellow-800 dark:text-yellow-200">Note:</strong>
                            <p className="text-yellow-700 dark:text-yellow-300 mt-1">
                              Your Instagram account must be converted to a Business or Creator account to use the Graph API. 
                              You can do this in your Instagram app settings.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
              <CardDescription>
                You&apos;ll need to create a Facebook App and get an Instagram Access Token. 
                Click &quot;View Guide&quot; for detailed instructions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                <div className="flex gap-2">
                  <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <strong className="text-blue-800 dark:text-blue-200">Quick Links:</strong>
                    <div className="flex gap-4 mt-2">
                      <a href="https://developers.facebook.com/apps" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline">
                        Facebook Developers
                      </a>
                      <a href="https://developers.facebook.com/docs/instagram-api/getting-started" target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 underline">
                        Instagram API Docs
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Step 2: Credentials */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <span className="instagram-gradient w-8 h-8 rounded-full flex items-center justify-center text-white font-bold">
                  2
                </span>
                Enter Your Credentials
              </CardTitle>
              <CardDescription>
                Enter your Instagram Access Token and Business Account ID
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="accessToken">Instagram Access Token</Label>
                <Input
                  id="accessToken"
                  type="password"
                  placeholder="Enter your access token"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="userId">Instagram Business Account ID</Label>
                <Input
                  id="userId"
                  placeholder="Enter your Instagram User ID"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                />
                <p className="text-xs text-muted-foreground">
                  This is your Instagram Business Account ID (numeric)
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleTestConnection}
                  disabled={isTesting || !accessToken || !userId}
                >
                  {isTesting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Testing...
                    </>
                  ) : (
                    'Test Connection'
                  )}
                </Button>
                <Button
                  variant="instagram"
                  onClick={handleConnect}
                  disabled={isConnecting || !accessToken || !userId}
                  className="flex-1"
                >
                  {isConnecting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" />
                      Connect Account
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

