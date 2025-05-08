
import React, { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { 
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { medicalAbbreviations, commonMedicalTerms } from "@/utils/medical-terminology";

interface PredictiveTextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  onValueChange?: (value: string) => void;
  suggestions?: string[];
  minLength?: number;
  maxSuggestions?: number;
}

export function PredictiveTextArea({ 
  className, 
  value, 
  onChange, 
  onValueChange, 
  suggestions = [],
  minLength = 2,
  maxSuggestions = 5,
  ...props 
}: PredictiveTextAreaProps) {
  const [currentValue, setCurrentValue] = useState<string>(value?.toString() || "");
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const [currentSuggestions, setCurrentSuggestions] = useState<string[]>([]);
  const [cursorPosition, setcursorPosition] = useState<number>(0);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const [currentWord, setCurrentWord] = useState<string>("");
  const [popoverPosition, setPopoverPosition] = useState({ top: 0, left: 0 });

  // Get cursor position in textarea
  const getCursorPosition = (): number => {
    if (!textAreaRef.current) return 0;
    return textAreaRef.current.selectionStart || 0;
  };

  // Get current word being typed
  const getCurrentWord = (text: string, position: number): string => {
    const textUpToCursor = text.substring(0, position);
    const words = textUpToCursor.split(/\s/);
    return words[words.length - 1] || "";
  };

  // Update suggestions based on current word
  useEffect(() => {
    if (!currentWord || currentWord.length < minLength) {
      setShowSuggestions(false);
      return;
    }

    let matches: string[] = [];
    
    // First check for medical abbreviations
    const abbreviationMatches = Object.keys(medicalAbbreviations)
      .filter(abbr => abbr.toLowerCase().startsWith(currentWord.toLowerCase()));
    
    // Then check for medical terms
    const termMatches = commonMedicalTerms
      .filter(term => term.toLowerCase().startsWith(currentWord.toLowerCase()));
    
    // Combine with custom suggestions
    matches = [
      ...abbreviationMatches, 
      ...termMatches,
      ...suggestions.filter(s => s.toLowerCase().startsWith(currentWord.toLowerCase()))
    ];
    
    // Remove duplicates and limit
    matches = Array.from(new Set(matches)).slice(0, maxSuggestions);
    
    setCurrentSuggestions(matches);
    setShowSuggestions(matches.length > 0);
    setSelectedIndex(0);

    // Calculate popover position
    if (textAreaRef.current) {
      const { selectionStart } = textAreaRef.current;
      const text = currentValue.substring(0, selectionStart);
      const cursorPosition = selectionStart || 0;
      
      // Create a temporary span to measure text dimensions
      const span = document.createElement('span');
      span.style.visibility = 'hidden';
      span.style.position = 'absolute';
      span.style.whiteSpace = 'pre-wrap';
      span.style.font = window.getComputedStyle(textAreaRef.current).font;
      span.textContent = text;
      
      document.body.appendChild(span);
      const { width } = span.getBoundingClientRect();
      document.body.removeChild(span);
      
      // Get textarea metrics
      const textareaRect = textAreaRef.current.getBoundingClientRect();
      const lineHeight = parseInt(window.getComputedStyle(textAreaRef.current).lineHeight);
      const paddingTop = parseInt(window.getComputedStyle(textAreaRef.current).paddingTop);
      const paddingLeft = parseInt(window.getComputedStyle(textAreaRef.current).paddingLeft);
      
      // Calculate line breaks
      const lines = text.split('\n');
      const lineCount = lines.length;
      const lastLine = lines[lines.length - 1] || '';
      
      setPopoverPosition({
        top: paddingTop + (lineCount - 1) * lineHeight + 20, // Add offset for better positioning
        left: Math.min(paddingLeft + lastLine.length * 8, textareaRect.width - 200) // Approximate char width
      });
    }
  }, [currentWord, minLength, suggestions, maxSuggestions]);

  // Handle textarea change
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setCurrentValue(newValue);
    
    // Get cursor position and current word
    const pos = getCursorPosition();
    setcursorPosition(pos);
    
    const word = getCurrentWord(newValue, pos);
    setCurrentWord(word);
    
    // Call original handlers
    if (onChange) onChange(e);
    if (onValueChange) onValueChange(newValue);
  };

  // Handle suggestion selection
  const applySuggestion = (suggestion: string) => {
    if (!textAreaRef.current) return;
    
    const position = cursorPosition;
    const text = currentValue;
    
    // Get word boundaries
    const textBeforeCursor = text.substring(0, position);
    const wordsBeforeCursor = textBeforeCursor.split(/\s/);
    const currentWordStart = textBeforeCursor.length - wordsBeforeCursor[wordsBeforeCursor.length - 1].length;
    
    const textBeforeWord = text.substring(0, currentWordStart);
    const textAfterCursor = text.substring(position);
    
    // Is this an abbreviation with expansion?
    const replacementText = medicalAbbreviations[suggestion] 
      ? `${suggestion} (${medicalAbbreviations[suggestion]})` 
      : suggestion;
    
    const newValue = textBeforeWord + replacementText + textAfterCursor;
    setCurrentValue(newValue);
    if (onValueChange) onValueChange(newValue);
    
    // Close suggestions
    setShowSuggestions(false);
    
    // Focus and set cursor position after the inserted suggestion
    setTimeout(() => {
      if (textAreaRef.current) {
        textAreaRef.current.focus();
        const newPosition = currentWordStart + replacementText.length;
        textAreaRef.current.setSelectionRange(newPosition, newPosition);
      }
    }, 10);
  };

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showSuggestions && currentSuggestions.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % currentSuggestions.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + currentSuggestions.length) % currentSuggestions.length);
      } else if (e.key === 'Tab' || e.key === 'Enter') {
        if (showSuggestions) {
          e.preventDefault();
          applySuggestion(currentSuggestions[selectedIndex]);
        }
      } else if (e.key === 'Escape') {
        setShowSuggestions(false);
      }
    }
  };

  return (
    <div className="relative">
      <textarea
        ref={textAreaRef}
        className={cn(
          "flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        value={currentValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        {...props}
      />
      
      {showSuggestions && (
        <div
          ref={popoverRef}
          className="absolute z-50 bg-popover rounded-md shadow-md p-1 w-60"
          style={{ top: popoverPosition.top, left: popoverPosition.left }}
        >
          <ul className="py-1">
            {currentSuggestions.map((suggestion, index) => (
              <li 
                key={index}
                className={cn(
                  "px-3 py-1.5 text-sm cursor-pointer hover:bg-accent rounded-sm flex items-center justify-between",
                  selectedIndex === index && "bg-accent"
                )}
                onClick={() => applySuggestion(suggestion)}
              >
                <span>{suggestion}</span>
                {medicalAbbreviations[suggestion] && (
                  <span className="text-xs text-muted-foreground">
                    {medicalAbbreviations[suggestion]}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
