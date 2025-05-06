
import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }
  
  try {
    // Get request body
    const { noteContent, userId } = await req.json()
    
    // Validate required params
    if (!noteContent) {
      return new Response(
        JSON.stringify({ error: 'Missing required parameters' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    // Create Supabase client
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: req.headers.get('Authorization')! } } }
    )
    
    // Get user from auth
    const {
      data: { user },
    } = await supabaseClient.auth.getUser()
    
    if (!user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }
    
    // The user ID from the request should match the authenticated user
    const effectiveUserId = userId || user.id
    
    // Apply learned patterns to the note
    const { enhancedContent, appliedPatterns } = await applyLearningPatterns(
      supabaseClient, 
      effectiveUserId, 
      noteContent
    )
    
    return new Response(
      JSON.stringify({
        success: true,
        enhancedContent,
        appliedPatterns
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

/**
 * Apply learned patterns to transform a note according to user preferences
 */
async function applyLearningPatterns(supabase, userId, noteContent) {
  // Fetch user's learning patterns
  const { data: patterns, error } = await supabase
    .from('learning_patterns')
    .select('*')
    .eq('user_id', userId)
    .order('confidence', { ascending: false })
    .order('usage_count', { ascending: false })
  
  if (error || !patterns || patterns.length === 0) {
    return { enhancedContent: noteContent, appliedPatterns: 0 }
  }
  
  let enhancedContent = String(noteContent)
  let appliedPatterns = 0
  
  // Apply sentence-level edits
  const sentencePatterns = patterns.filter(p => p.pattern_type === 'sentence_edit' && p.confidence > 0.7)
  if (sentencePatterns.length > 0) {
    // Split content into sentences
    let sentences = enhancedContent.split(/([.!?]+\s+)/)
    
    // Apply sentence patterns
    for (let i = 0; i < sentences.length; i++) {
      const sentence = sentences[i].trim()
      // Skip punctuation-only segments
      if (sentence.match(/^[.!?]+\s*$/)) continue
      
      for (const pattern of sentencePatterns) {
        // Calculate similarity to determine if pattern should apply
        const similarity = calculateSimilarity(sentence, pattern.source_text)
        if (similarity > 0.8) {
          // Apply the pattern
          sentences[i] = pattern.target_text
          appliedPatterns++
          break // Apply only one pattern per sentence
        }
      }
    }
    
    // Rejoin content
    enhancedContent = sentences.join('')
  }
  
  // Apply word-level replacements
  const wordPatterns = patterns.filter(p => 
    (p.pattern_type === 'word_replacement' || p.pattern_type === 'word_removal') && 
    p.confidence > 0.7
  )
  
  if (wordPatterns.length > 0) {
    for (const pattern of wordPatterns) {
      // For word replacements/removals, we use regex to replace full words
      const sourceWord = pattern.source_text.toLowerCase()
      const regex = new RegExp(`\\b${escapeRegExp(sourceWord)}\\b`, 'gi')
      const replacement = pattern.target_text || ''
      
      // Count occurrences before replacement
      const matches = enhancedContent.match(regex)
      if (matches && matches.length > 0) {
        // Apply replacement
        enhancedContent = enhancedContent.replace(regex, replacement)
        appliedPatterns += matches.length
      }
    }
  }
  
  return { enhancedContent, appliedPatterns }
}

/**
 * Calculate similarity between two strings
 */
function calculateSimilarity(str1, str2) {
  if (str1 === str2) return 1.0
  if (!str1 || !str2) return 0.0
  
  // Convert to lowercase for case-insensitive comparison
  const a = String(str1).toLowerCase()
  const b = String(str2).toLowerCase()
  
  // Simple implementation using Levenshtein distance
  const matrix = []
  
  // Increment along the first column of each row
  for (let i = 0; i <= b.length; i++) {
    matrix[i] = [i]
  }
  
  // Increment each column in the first row
  for (let j = 0; j <= a.length; j++) {
    matrix[0][j] = j
  }
  
  // Fill in the rest of the matrix
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b.charAt(i-1) === a.charAt(j-1)) {
        matrix[i][j] = matrix[i-1][j-1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i-1][j-1] + 1, // substitution
          matrix[i][j-1] + 1,   // insertion
          matrix[i-1][j] + 1    // deletion
        )
      }
    }
  }
  
  const maxLen = Math.max(a.length, b.length)
  if (maxLen === 0) return 1.0
  
  // Calculate similarity as 1 - normalized distance
  return 1.0 - (matrix[b.length][a.length] / maxLen)
}

/**
 * Escape special characters for use in regex
 */
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
