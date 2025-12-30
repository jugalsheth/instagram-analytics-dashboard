'use client'

import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useToast } from '@/components/ui/use-toast'
import { Upload, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react'
import { processInstagramCSV, validateCSVFile } from '@/lib/csv-processor'
import { useAppStore } from '@/lib/store'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'

export function CSVUpload() {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const { toast } = useToast()
  const { setProfile, setMedia, setDataSource } = useAppStore()
  const router = useRouter()

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) {
      console.error('No file selected')
      return
    }

    console.log('File selected:', {
      name: file.name,
      size: file.size,
      type: file.type,
      lastModified: file.lastModified
    })

    // Basic validation - check extension
    const fileName = file.name.toLowerCase()
    if (!fileName.endsWith('.csv')) {
      toast({
        title: 'Invalid File',
        description: `File must be a CSV file (.csv extension required). Found: ${file.name}`,
        variant: 'destructive',
      })
      return
    }

    // Check file size - but be lenient, try to read anyway if size check fails
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: 'File Too Large',
        description: `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) must be less than 10MB`,
        variant: 'destructive',
      })
      return
    }

    setFileName(file.name)
    setIsProcessing(true)

    try {
      // Read file with explicit encoding
      let text: string
      try {
        text = await file.text()
      } catch (readError: any) {
        console.error('Error reading file:', readError)
        toast({
          title: 'File Read Error',
          description: `Could not read the file: ${readError.message || 'Unknown error'}. Please try again or check the file.`,
          variant: 'destructive',
        })
        setIsProcessing(false)
        return
      }

      console.log('File read successfully:', {
        name: file.name,
        size: file.size,
        textLength: text.length,
        firstChars: text.substring(0, 200),
        hasBOM: text.length > 0 && text.charCodeAt(0) === 0xFEFF
      })
      
      if (!text || text.trim().length === 0) {
        toast({
          title: 'Empty File',
          description: `The file appears to be empty or could not be read. File size reported: ${file.size} bytes, text length: ${text.length}. Please check the file and try again.`,
          variant: 'destructive',
        })
        setIsProcessing(false)
        return
      }
      
      // Check if file looks like CSV (has commas or common CSV patterns)
      const hasCommas = text.includes(',')
      const hasNewlines = text.includes('\n') || text.includes('\r')
      if (!hasCommas && !hasNewlines) {
        toast({
          title: 'Invalid CSV Format',
          description: 'The file does not appear to be a valid CSV file. Please ensure it contains comma-separated values.',
          variant: 'destructive',
        })
        setIsProcessing(false)
        return
      }
      
      const result = processInstagramCSV(text)
      console.log('Processing result:', { 
        mediaCount: result.media.length, 
        profile: result.profile, 
        errors: result.errors,
        errorCount: result.errors.length
      })

      if (result.errors.length > 0) {
        console.warn('CSV processing warnings:', result.errors)
        if (result.errors.length === result.media.length && result.media.length === 0) {
          // All errors, no data
          toast({
            title: 'CSV Processing Failed',
            description: result.errors[0] || 'Failed to process CSV file',
            variant: 'destructive',
          })
          setIsProcessing(false)
          return
        }
      }

      if (result.media.length === 0 && !result.profile) {
        const errorMsg = result.errors.length > 0 
          ? `Parsing errors: ${result.errors.slice(0, 3).join('; ')}${result.errors.length > 3 ? '...' : ''}`
          : 'The CSV file does not contain recognizable Instagram data. Please ensure your CSV includes columns like: Post ID, Description, Likes, Comments, Publish time, etc.'
        toast({
          title: 'No Data Found',
          description: errorMsg,
          variant: 'destructive',
        })
        setIsProcessing(false)
        return
      }

      // Update store
      if (result.profile) {
        setProfile(result.profile)
      }
      setMedia(result.media)
      setDataSource('csv')

      toast({
        title: 'CSV Uploaded Successfully',
        description: `Processed ${result.media.length} posts${result.errors.length > 0 ? ` (${result.errors.length} warnings)` : ''}`,
      })

      // Redirect to dashboard
      router.push('/dashboard')
    } catch (error: any) {
      toast({
        title: 'Upload Failed',
        description: error.message || 'Failed to process CSV file',
        variant: 'destructive',
      })
    } finally {
      setIsProcessing(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (!file) return

    if (fileInputRef.current) {
      // Create a fake event to reuse the handler
      const fakeEvent = {
        target: { files: [file] },
      } as any
      handleFileSelect(fakeEvent)
    }
  }

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault()
  }

  return (
    <Card className="border-2 border-dashed hover:border-primary transition-colors">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Upload className="w-5 h-5" />
          Upload Instagram Data CSV
        </CardTitle>
        <CardDescription>
          Upload a CSV file exported from Instagram to analyze your content with advanced NLP and ML insights
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className="border-2 border-dashed rounded-lg p-8 text-center hover:bg-muted/50 transition-colors cursor-pointer"
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv,application/vnd.ms-excel,text/comma-separated-values"
            onChange={handleFileSelect}
            className="hidden"
          />
          
          {isProcessing ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-4"
            >
              <Loader2 className="w-12 h-12 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Processing CSV file...</p>
            </motion.div>
          ) : fileName ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-4"
            >
              <CheckCircle2 className="w-12 h-12 text-green-600" />
              <div>
                <p className="font-medium">{fileName}</p>
                <p className="text-sm text-muted-foreground">Click to upload a different file</p>
              </div>
            </motion.div>
          ) : (
            <div className="flex flex-col items-center gap-4">
              <div className="instagram-gradient p-4 rounded-full">
                <FileText className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="font-medium mb-2">
                  Drag and drop your CSV file here, or click to browse
                </p>
                <p className="text-sm text-muted-foreground">
                  Supported formats: Instagram export CSV (max 10MB)
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg">
          <div className="flex gap-2">
            <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <strong className="text-blue-800 dark:text-blue-200">CSV Format:</strong>
              <p className="text-blue-700 dark:text-blue-300 mt-1">
                Your CSV should include columns like: caption, likes, comments, timestamp, media_url, etc.
                The system will automatically detect and map common Instagram export formats.
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

