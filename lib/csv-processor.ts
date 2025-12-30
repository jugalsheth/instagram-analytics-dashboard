import Papa from 'papaparse'
import { InstagramMedia, InstagramProfile } from './store'

export interface CSVRow {
  [key: string]: string | number
}

export interface ProcessedCSVData {
  profile: InstagramProfile | null
  media: InstagramMedia[]
  errors: string[]
}

/**
 * Process Instagram CSV export data
 * Supports various Instagram export formats
 */
export function processInstagramCSV(csvText: string): ProcessedCSVData {
  const errors: string[] = []
  let profile: InstagramProfile | null = null
  const media: InstagramMedia[] = []

  try {
    // Check if file is actually empty
    if (!csvText || csvText.trim().length === 0) {
      errors.push('CSV file is empty or could not be read')
      return { profile, media, errors }
    }

    // Remove BOM if present and normalize line endings
    let cleanedText = csvText
    if (cleanedText.length > 0 && cleanedText.charCodeAt(0) === 0xFEFF) {
      cleanedText = cleanedText.slice(1)
    }
    // Normalize line endings to \n
    cleanedText = cleanedText.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
    
    // Try parsing with more lenient settings first
    const result = Papa.parse(cleanedText, {
      header: true,
      skipEmptyLines: false,
      transformHeader: (header) => header ? header.trim().toLowerCase() : '',
      quoteChar: '"',
      escapeChar: '"',
      newline: '\n',
      delimiter: ',',
      // More lenient parsing options
      dynamicTyping: false,
      transform: undefined,
    })

    // Log parsing results for debugging
    console.log('CSV Parse Result:', {
      dataLength: result.data.length,
      errors: result.errors.length,
      meta: result.meta,
      firstRow: result.data[0],
    })

    // Filter out completely empty rows after parsing and trim values
    const nonEmptyRows = result.data.map((row: any, index: number) => {
      if (!row || typeof row !== 'object') {
        console.warn(`Row ${index + 1} is not an object:`, row)
        return null
      }
      const trimmedRow: any = {}
      const keys = Object.keys(row)
      if (keys.length === 0) {
        console.warn(`Row ${index + 1} has no keys`)
        return null
      }
      keys.forEach(key => {
        const value = row[key]
        trimmedRow[key] = typeof value === 'string' ? value.trim() : (value !== null && value !== undefined ? value : '')
      })
      return trimmedRow
    }).filter((row: any, index: number) => {
      if (!row) return false
      const hasData = Object.values(row).some(val => {
        const strVal = String(val || '')
        return strVal.trim() !== '' && strVal !== 'undefined' && strVal !== 'null'
      })
      if (!hasData && index < 5) {
        console.warn(`Row ${index + 1} appears empty:`, row)
      }
      return hasData
    })

    if (result.errors.length > 0) {
      // Log all errors for debugging
      console.warn('CSV Parse Errors:', result.errors)
      // Filter out non-critical errors (like mismatched quotes that PapaParse handles)
      const criticalErrors = result.errors.filter((e) => 
        !e.message?.includes('Quoted field unterminated') && 
        !e.message?.includes('Trailing quote') &&
        !e.message?.includes('Unexpected field') &&
        e.type !== 'Quotes'
      )
      if (criticalErrors.length > 0) {
        errors.push(...criticalErrors.map((e) => `${e.type || 'Error'}: ${e.message || 'Unknown error'} (Row ${e.row || 'unknown'})`))
      }
    }

    const rows = nonEmptyRows as CSVRow[]
    
    console.log('Filtered rows:', rows.length, 'First row keys:', rows[0] ? Object.keys(rows[0]) : 'none')

    if (rows.length === 0) {
      errors.push('CSV file appears to be empty after parsing. Please check the file format.')
      // Try to provide helpful debugging info
      if (result.data.length > 0) {
        errors.push(`Parsed ${result.data.length} rows but all were empty. First row sample: ${JSON.stringify(result.data[0]).substring(0, 200)}`)
      }
      return { profile, media, errors }
    }

    // Detect CSV format based on headers
    const headers = Object.keys(rows[0] || {})
    console.log('CSV Headers detected:', headers)
    
    if (headers.length === 0) {
      errors.push('No headers found in CSV file. Please ensure the first row contains column names.')
      return { profile, media, errors }
    }
    
    const hasMediaData = headers.some(
      (h) => h.includes('post') || h.includes('media') || h.includes('caption') || h.includes('like') || h.includes('comment') || h.includes('description')
    )
    
    console.log('Has media data:', hasMediaData, 'Headers:', headers)

    if (hasMediaData) {
      // Process media/posts data
      rows.forEach((row, index) => {
        try {
          const mediaItem = parseMediaRow(row, headers)
          if (mediaItem) {
            media.push(mediaItem)
          }
        } catch (error: any) {
          errors.push(`Row ${index + 2}: ${error.message}`)
        }
      })

      // Extract profile info from first row or calculate from media
      profile = extractProfileFromMedia(media, rows[0])
    } else {
      // Try to parse as profile data
      if (rows[0]) {
        profile = parseProfileRow(rows[0], headers)
      }
    }

    return { profile, media, errors }
  } catch (error: any) {
    errors.push(`CSV parsing error: ${error.message}`)
    return { profile, media, errors }
  }
}

function parseMediaRow(row: CSVRow, headers: string[]): InstagramMedia | null {
  // Flexible field mapping for different CSV formats (Meta export format prioritized)
  const fieldMap: Record<string, string[]> = {
    id: ['post id', 'id', 'media id', 'media_id'],
    caption: ['description', 'caption', 'text', 'post caption', 'caption/text'],
    mediaUrl: ['media url', 'media_url', 'url', 'image url', 'photo url', 'video url'],
    permalink: ['permalink', 'link', 'url', 'post url', 'instagram url'],
    timestamp: ['publish time', 'timestamp', 'date', 'time', 'created time', 'created_at', 'posted at'],
    likeCount: ['likes', 'like count', 'like_count', 'likes count'],
    commentsCount: ['comments', 'comments count', 'comments_count', 'comment count'],
    mediaType: ['post type', 'media type', 'type', 'media_type', 'content type'],
    views: ['views', 'view count', 'views_count'],
    reach: ['reach', 'reach count'],
    saves: ['saves', 'save count', 'saves_count'],
  }

  const getField = (key: string): string | undefined => {
    const possibleFields = fieldMap[key] || [key]
    for (const field of possibleFields) {
      // Check for exact match first (case-insensitive), then partial match
      const exactMatch = headers.find((h) => h.toLowerCase() === field.toLowerCase())
      if (exactMatch && row[exactMatch] !== undefined && row[exactMatch] !== '') {
        return String(row[exactMatch])
      }
      const header = headers.find((h) => h.toLowerCase().includes(field.toLowerCase()))
      if (header && row[header] !== undefined && row[header] !== '') {
        return String(row[header])
      }
    }
    return undefined
  }

  const id = getField('id')
  if (!id) {
    // Generate ID if not present
    const caption = getField('caption') || ''
    const timestamp = getField('timestamp') || Date.now().toString()
    if (!caption && !timestamp) return null
  }

  const caption = getField('caption') || ''
  const mediaUrl = getField('mediaUrl') || ''
  const permalink = getField('permalink') || mediaUrl || '#'
  const timestamp = getField('timestamp') || new Date().toISOString()
  const likeCount = parseInt(getField('likeCount') || '0', 10)
  const commentsCount = parseInt(getField('commentsCount') || '0', 10)
  const views = parseInt(getField('views') || '0', 10)
  const reach = parseInt(getField('reach') || '0', 10)
  const saves = parseInt(getField('saves') || '0', 10)
  const mediaTypeRaw = (getField('mediaType') || 'IMAGE').toUpperCase()

  // Normalize media type - handle Meta export format (IG reel, IG video, etc.)
  let mediaType: 'IMAGE' | 'VIDEO' | 'CAROUSEL_ALBUM' = 'IMAGE'
  if (mediaTypeRaw.includes('REEL') || mediaTypeRaw.includes('VIDEO') || mediaTypeRaw === 'IG REEL') {
    mediaType = 'VIDEO'
  } else if (mediaTypeRaw.includes('CAROUSEL') || mediaTypeRaw.includes('ALBUM')) {
    mediaType = 'CAROUSEL_ALBUM'
  } else if (mediaTypeRaw.includes('PHOTO') || mediaTypeRaw.includes('IMAGE')) {
    mediaType = 'IMAGE'
  }

  // Parse timestamp - handle various formats including Meta export format (MM/DD/YYYY HH:MM)
  let parsedTimestamp = timestamp
  try {
    if (timestamp && timestamp.trim() !== '') {
      // Handle Meta export format: "MM/DD/YYYY HH:MM" (e.g., "12/27/2025 09:13")
      let dateStr = timestamp.trim()
      if (/^\d{2}\/\d{2}\/\d{4} \d{2}:\d{2}$/.test(dateStr)) {
        // Convert MM/DD/YYYY HH:MM to ISO format
        const [datePart, timePart] = dateStr.split(' ')
        const [month, day, year] = datePart.split('/')
        dateStr = `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}T${timePart}:00`
      }
      const date = new Date(dateStr)
      if (!isNaN(date.getTime())) {
        parsedTimestamp = date.toISOString()
      } else {
        // Try to create a fallback date if parsing fails
        parsedTimestamp = new Date().toISOString()
      }
    } else {
      // No timestamp provided, use current date
      parsedTimestamp = new Date().toISOString()
    }
  } catch {
    // Fallback to current date if parsing fails
    parsedTimestamp = new Date().toISOString()
  }

  // Include insights if available from Meta export
  const insights = views > 0 || reach > 0 || saves > 0 ? {
    engagement: likeCount + commentsCount,
    impressions: views,
    reach: reach,
    saved: saves,
  } : undefined

  return {
    id: id || `csv-${Date.now()}-${Math.random()}`,
    caption: caption || undefined,
    media_type: mediaType,
    media_url: mediaUrl || (mediaType === 'VIDEO' ? '/placeholder-video.jpg' : '/placeholder-image.jpg'),
    permalink,
    timestamp: parsedTimestamp,
    like_count: likeCount || 0,
    comments_count: commentsCount || 0,
    insights,
  }
}

function parseProfileRow(row: CSVRow, headers: string[]): InstagramProfile | null {
  const fieldMap: Record<string, string[]> = {
    username: ['username', 'user', 'account', 'instagram username'],
    followers: ['followers', 'follower count', 'followers_count', 'followers count'],
    following: ['following', 'following count', 'follows_count', 'following count', 'follows'],
    posts: ['posts', 'media count', 'media_count', 'post count', 'total posts'],
  }

  const getField = (key: string): string | number | undefined => {
    const possibleFields = fieldMap[key] || [key]
    for (const field of possibleFields) {
      const header = headers.find((h) => h.includes(field))
      if (header && row[header] !== undefined && row[header] !== '') {
        return row[header]
      }
    }
    return undefined
  }

  const username = String(getField('username') || 'unknown')
  const followers = parseInt(String(getField('followers') || '0'), 10)
  const following = parseInt(String(getField('following') || '0'), 10)
  const posts = parseInt(String(getField('posts') || '0'), 10)

  if (!username || username === 'unknown') {
    return null
  }

  return {
    id: `csv-profile-${username}`,
    username,
    followers_count: followers,
    follows_count: following,
    media_count: posts,
  }
}

/**
 * Estimate follower count using multiple methods for better accuracy
 * IMPORTANT: Reach can be 10x-1000x higher than followers for viral posts,
 * so we need to filter out outliers and use typical post engagement
 */
function estimateFollowersFromMedia(media: InstagramMedia[]): number {
  if (media.length === 0) return 0

  // Prepare data with engagement metrics
  const postsData = media
    .map(m => ({
      engagement: (m.like_count || 0) + (m.comments_count || 0),
      likes: m.like_count || 0,
      comments: m.comments_count || 0,
      reach: m.insights?.reach || 0,
      views: m.insights?.impressions || 0,
    }))
    .filter(m => m.engagement > 0)

  if (postsData.length === 0) return 0

  // Method 1: Filter out viral posts and use typical post engagement
  // Viral posts have reach/engagement that's 5x+ higher than typical posts
  const allReaches = postsData.map(p => p.reach).filter(r => r > 0).sort((a, b) => a - b)
  const allEngagements = postsData.map(p => p.engagement).sort((a, b) => a - b)
  
  // Calculate median and IQR (Interquartile Range) to identify outliers
  const getMedian = (arr: number[]) => {
    if (arr.length === 0) return 0
    const mid = Math.floor(arr.length / 2)
    return arr.length % 2 === 0 ? (arr[mid - 1] + arr[mid]) / 2 : arr[mid]
  }
  
  const medianReach = allReaches.length > 0 ? getMedian(allReaches) : 0
  const medianEngagement = getMedian(allEngagements)
  
  // Filter out viral posts: reach > 3x median OR engagement > 5x median
  const typicalPosts = postsData.filter(p => {
    const isViralByReach = p.reach > 0 && medianReach > 0 && p.reach > medianReach * 3
    const isViralByEngagement = medianEngagement > 0 && p.engagement > medianEngagement * 5
    return !isViralByReach && !isViralByEngagement
  })

  // Use typical posts if we have enough (at least 3), otherwise use all but filter more aggressively
  const postsToUse = typicalPosts.length >= 3 ? typicalPosts : postsData.filter(p => {
    const isViralByReach = p.reach > 0 && medianReach > 0 && p.reach > medianReach * 10
    const isViralByEngagement = medianEngagement > 0 && p.engagement > medianEngagement * 10
    return !isViralByReach && !isViralByEngagement
  })

  if (postsToUse.length === 0) {
    // Fallback: use bottom 50% of posts (least viral)
    const sortedByEngagement = [...postsData].sort((a, b) => a.engagement - b.engagement)
    postsToUse.push(...sortedByEngagement.slice(0, Math.ceil(sortedByEngagement.length / 2)))
  }

  // Method 2: Calculate from typical post engagement rate
  // Typical engagement rates: 0.5-1% for small accounts, 1-3% for medium, 2-5% for large
  // We'll use a conservative 1.5% for estimation
  const avgTypicalEngagement = postsToUse.reduce((sum, p) => sum + p.engagement, 0) / postsToUse.length
  const medianTypicalEngagement = getMedian(postsToUse.map(p => p.engagement))
  
  // Use median for more robust estimate (less affected by outliers)
  const typicalEngagement = medianTypicalEngagement > 0 ? medianTypicalEngagement : avgTypicalEngagement
  
  // Engagement rate: 1-2% is typical for small-medium accounts
  // Lower engagement rate = more followers, higher rate = fewer followers
  let estimatedEngagementRate = 0.015 // 1.5% default
  
  // Adjust based on engagement pattern
  if (typicalEngagement < 50) {
    // Very low engagement, might be smaller account or low engagement rate
    estimatedEngagementRate = 0.01 // 1% - smaller account
  } else if (typicalEngagement > 200) {
    // Higher engagement, might be better engagement rate
    estimatedEngagementRate = 0.02 // 2% - better engagement
  }

  const engagementBasedEstimate = Math.round(typicalEngagement / estimatedEngagementRate)

  // Method 3: Use reach of typical posts (if available)
  // For typical posts, reach is often 1.5-3x followers (includes some non-followers)
  const typicalReaches = postsToUse.map(p => p.reach).filter(r => r > 0)
  let reachBasedEstimate = 0
  
  if (typicalReaches.length >= 3) {
    const medianTypicalReach = getMedian(typicalReaches)
    // Reach is typically 1.5-2.5x followers for typical posts (not viral)
    // Use 2x as conservative estimate
    reachBasedEstimate = Math.round(medianTypicalReach / 2)
  }

  // Method 4: Blend estimates if we have both
  let finalEstimate = engagementBasedEstimate
  
  if (reachBasedEstimate > 0) {
    // Weighted average: 70% engagement-based, 30% reach-based
    // (Engagement is more reliable, reach can still be inflated)
    finalEstimate = Math.round(engagementBasedEstimate * 0.7 + reachBasedEstimate * 0.3)
  }

  // Cap estimate at reasonable maximum (if engagement suggests very large account, be conservative)
  // If typical engagement is very high, the account might be larger, but cap at 100K for safety
  finalEstimate = Math.min(finalEstimate, 100000)

  console.log('Follower estimation:', {
    totalPosts: media.length,
    typicalPostsUsed: postsToUse.length,
    medianReach: medianReach > 0 ? Math.round(medianReach) : 'N/A',
    medianEngagement: Math.round(medianTypicalEngagement),
    engagementBasedEstimate,
    reachBasedEstimate: reachBasedEstimate > 0 ? reachBasedEstimate : 'N/A',
    finalEstimate,
    estimatedRate: (estimatedEngagementRate * 100).toFixed(2) + '%'
  })

  return finalEstimate
}

function extractProfileFromMedia(
  media: InstagramMedia[],
  firstRow?: CSVRow
): InstagramProfile | null {
  // Try to extract profile info from first row (Meta export format)
  if (firstRow) {
    const headers = Object.keys(firstRow)
    const usernameField = headers.find((h) => 
      h.toLowerCase().includes('account username') || 
      h.toLowerCase().includes('username') ||
      h.toLowerCase() === 'account username'
    )
    const accountNameField = headers.find((h) => 
      h.toLowerCase().includes('account name') ||
      h.toLowerCase() === 'account name'
    )
    
    const username = usernameField ? String(firstRow[usernameField] || '').trim() : null
    const accountName = accountNameField ? String(firstRow[accountNameField] || '').trim() : null
    
    if (username && username !== '') {
      // Don't estimate followers - set to 0 as it's not a reliable metric
      return {
        id: `csv-profile-${username}`,
        username: username,
        followers_count: 0,
        follows_count: 0,
        media_count: media.length,
      }
    }
    
    // Try standard profile parsing
    const profile = parseProfileRow(firstRow, headers)
    if (profile) {
      return profile
    }
  }

  // Calculate from media data as fallback
  if (media.length > 0) {
    return {
      id: 'csv-profile',
      username: 'csv_user',
      followers_count: 0,
      follows_count: 0,
      media_count: media.length,
    }
  }

  return null
}

/**
 * Validate CSV file before processing
 */
export function validateCSVFile(file: File): { valid: boolean; error?: string } {
  // Check if file exists
  if (!file) {
    return { valid: false, error: 'No file selected' }
  }

  // Check file extension (case-insensitive)
  const fileName = file.name.toLowerCase()
  if (!fileName.endsWith('.csv')) {
    return { valid: false, error: `File must be a CSV file (.csv extension required). Found: ${file.name}` }
  }

  // Check MIME type as additional validation (some browsers may not set this correctly)
  const mimeType = file.type
  if (mimeType && mimeType !== '' && !mimeType.includes('csv') && !mimeType.includes('text/plain') && !mimeType.includes('application/vnd.ms-excel') && !mimeType.includes('text/comma-separated-values')) {
    // Only fail on explicit non-CSV MIME types, ignore empty or generic text types
    if (!mimeType.includes('text') && !mimeType.includes('application') && !mimeType.includes('octet-stream')) {
      console.warn('Unexpected MIME type:', mimeType, 'for file:', file.name)
      // Don't fail validation based on MIME type alone, just warn
    }
  }

  if (file.size > 10 * 1024 * 1024) {
    // 10MB limit
    return { valid: false, error: `File size (${(file.size / 1024 / 1024).toFixed(2)}MB) must be less than 10MB` }
  }

  if (file.size === 0) {
    return { valid: false, error: 'File appears to be empty (0 bytes)' }
  }

  console.log('File validation passed:', { name: file.name, size: file.size, type: file.type })
  return { valid: true }
}

