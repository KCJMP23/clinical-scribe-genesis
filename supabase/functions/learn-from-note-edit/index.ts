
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
    const { noteId, originalContent, editedContent } = await req.json()
    
    // Validate required params
    if (!noteId || !originalContent || !editedContent) {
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
    
    // Implement a simple learning algorithm to detect patterns
    const patterns = await learnEditPatterns(supabaseClient, user.id, originalContent, editedContent)
    
    return new Response(
      JSON.stringify({
        success: true,
        patternsCount: patterns.length,
        patterns: patterns.slice(0, 5) // Return only top 5 patterns to reduce payload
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
 * Learn edit patterns from original and edited content
 */
async function learnEditPatterns(supabase, userId, originalContent, editedContent) {
  // Convert to string if needed
  const original = String(originalContent)
  const edited = String(editedContent)
  
  const patterns = []
  
  // Simple sentence-level comparison to start
  const originalSentences = original.split(/[.!?]+/).filter(s => s.trim().length > 0)
  const editedSentences = edited.split(/[.!?]+/).filter(s => s.trim().length > 0)
  
  // Look for common sentence modifications
  for (const origSentence of originalSentences) {
    const cleanOrig = origSentence.trim()
    
    // Skip very short segments
    if (cleanOrig.length < 10) continue
    
    // Find closest match in edited content
    let bestMatch = null
    let bestScore = 0
    
    for (const editSentence of editedSentences) {
      const cleanEdit = editSentence.trim()
      
      // Skip very short segments
      if (cleanEdit.length < 10) continue
      
      // Calculate similarity (very simple for now)
      const similarity = calculateSimilarity(cleanOrig, cleanEdit)
      
      // If good match and has changes
      if (similarity > 0.7 && similarity < 1.0 && similarity > bestScore) {
        bestMatch = cleanEdit
        bestScore = similarity
      }
    }
    
    // If we found a good match with edits
    if (bestMatch && bestScore > 0.7) {
      // Add pattern to database
      try {
        // Check if similar pattern exists
        const { data: existingPatterns } = await supabase
          .from('learning_patterns')
          .select('*')
          .eq('user_id', userId)
          .eq('source_text', cleanOrig)
          .eq('target_text', bestMatch)
        
        if (existingPatterns && existingPatterns.length > 0) {
          // Update existing pattern (increment usage count, increase confidence)
          const existingPattern = existingPatterns[0]
          const { error } = await supabase
            .from('learning_patterns')
            .update({
              usage_count: existingPattern.usage_count + 1,
              confidence: Math.min(0.95, existingPattern.confidence + 0.05),
              updated_at: new Date().toISOString()
            })
            .eq('id', existingPattern.id)
          
          if (!error) {
            patterns.push({
              id: existingPattern.id,
              pattern_type: 'sentence_edit',
              source_text: cleanOrig,
              target_text: bestMatch,
              confidence: Math.min(0.95, existingPattern.confidence + 0.05),
              usage_count: existingPattern.usage_count + 1
            })
          }
        } else {
          // Insert new pattern
          const { data: newPattern, error } = await supabase
            .from('learning_patterns')
            .insert({
              user_id: userId,
              pattern_type: 'sentence_edit',
              source_text: cleanOrig,
              target_text: bestMatch,
              confidence: 0.7,
              usage_count: 1
            })
            .select()
          
          if (!error && newPattern) {
            patterns.push({
              ...newPattern[0],
              pattern_type: 'sentence_edit',
              source_text: cleanOrig,
              target_text: bestMatch
            })
          }
        }
      } catch (err) {
        console.error('Error saving pattern:', err)
      }
    }
  }
  
  // Word replacements (common terms the user consistently changes)
  const wordPatterns = await learnWordReplacements(supabase, userId, original, edited)
  patterns.push(...wordPatterns)
  
  return patterns
}

/**
 * Learn word-level replacement patterns
 */
async function learnWordReplacements(supabase, userId, original, edited) {
  const patterns = []
  
  // Extract all words
  const originalWords = original.match(/\b\w+\b/g) || []
  const editedWords = edited.match(/\b\w+\b/g) || []
  
  // Count frequencies
  const origFreq = {}
  const editFreq = {}
  
  originalWords.forEach(word => {
    word = word.toLowerCase()
    origFreq[word] = (origFreq[word] || 0) + 1
  })
  
  editedWords.forEach(word => {
    word = word.toLowerCase()
    editFreq[word] = (editFreq[word] || 0) + 1
  })
  
  // Find patterns where frequencies significantly differ
  // (simplified for now - advanced NLP would be better here)
  for (const [word, count] of Object.entries(origFreq)) {
    // Words that appear multiple times in original but disappear or are reduced in edited
    if (count >= 2 && (!editFreq[word] || editFreq[word] < count * 0.5)) {
      // This word was significantly reduced or removed
      try {
        // Check if similar pattern exists
        const { data: existingPatterns } = await supabase
          .from('learning_patterns')
          .select('*')
          .eq('user_id', userId)
          .eq('pattern_type', 'word_removal')
          .eq('source_text', word.toLowerCase())
        
        if (existingPatterns && existingPatterns.length > 0) {
          // Update existing pattern
          const existingPattern = existingPatterns[0]
          const { error } = await supabase
            .from('learning_patterns')
            .update({
              usage_count: existingPattern.usage_count + 1,
              confidence: Math.min(0.95, existingPattern.confidence + 0.05),
              updated_at: new Date().toISOString()
            })
            .eq('id', existingPattern.id)
          
          if (!error) {
            patterns.push({
              id: existingPattern.id,
              pattern_type: 'word_removal',
              source_text: word.toLowerCase(),
              target_text: '',
              confidence: Math.min(0.95, existingPattern.confidence + 0.05),
              usage_count: existingPattern.usage_count + 1
            })
          }
        } else {
          // Insert new pattern
          const { data: newPattern, error } = await supabase
            .from('learning_patterns')
            .insert({
              user_id: userId,
              pattern_type: 'word_removal',
              source_text: word.toLowerCase(),
              target_text: '',
              confidence: 0.6,
              usage_count: 1
            })
            .select()
          
          if (!error && newPattern) {
            patterns.push({
              ...newPattern[0],
              pattern_type: 'word_removal',
              source_text: word.toLowerCase(),
              target_text: ''
            })
          }
        }
      } catch (err) {
        console.error('Error saving pattern:', err)
      }
    }
  }
  
  return patterns
}

/**
 * Calculate similarity between two strings (simple implementation)
 */
function calculateSimilarity(str1, str2) {
  if (str1 === str2) return 1.0
  if (!str1 || !str2) return 0.0
  
  const len1 = str1.length
  const len2 = str2.length
  
  // Very different lengths suggest different content
  if (len1 > len2 * 2 || len2 > len1 * 2) return 0.3
  
  // Simple character-based similarity
  const shorter = len1 < len2 ? str1 : str2
  const longer = len1 < len2 ? str2 : str1
  
  let matchCount = 0
  for (const char of shorter) {
    if (longer.includes(char)) {
      matchCount++
    }
  }
  
  return matchCount / shorter.length
}
