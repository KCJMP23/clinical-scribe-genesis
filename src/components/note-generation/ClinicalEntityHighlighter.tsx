
import React, { useState } from 'react';
import { Badge } from "@/components/ui/badge";
import { 
  AlertCircle,
  Pill, 
  Stethoscope,
  ActivitySquare,
  HeartPulse,
  ScanFace,
  CircuitBoard
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface Entity {
  entity: string;
  word: string;
  score: number;
  index: number;
  start: number;
  end: number;
}

interface ClinicalEntityHighlighterProps {
  content: string;
  entities: Entity[];
}

export function ClinicalEntityHighlighter({ content, entities }: ClinicalEntityHighlighterProps) {
  const [hoveredEntity, setHoveredEntity] = useState<Entity | null>(null);

  if (!content || !entities || entities.length === 0) {
    return <div className="whitespace-pre-line">{content}</div>;
  }

  // Sort entities by their position in the text (start index)
  const sortedEntities = [...entities].sort((a, b) => a.start - b.start);

  // Build segments of highlighted and non-highlighted text
  const segments: JSX.Element[] = [];
  let currentIndex = 0;

  sortedEntities.forEach((entity, idx) => {
    // Add any text before this entity
    if (entity.start > currentIndex) {
      const beforeText = content.substring(currentIndex, entity.start);
      segments.push(<span key={`text-${idx}`}>{beforeText}</span>);
    }

    // Add the highlighted entity
    const entityText = content.substring(entity.start, entity.end);
    segments.push(
      <TooltipProvider key={`entity-tooltip-${idx}`}>
        <Tooltip>
          <TooltipTrigger asChild>
            <span
              key={`entity-${idx}`}
              className={getEntityHighlightClass(entity.entity)}
              onMouseEnter={() => setHoveredEntity(entity)}
              onMouseLeave={() => setHoveredEntity(null)}
              data-entity-type={entity.entity}
            >
              {entityText}
            </span>
          </TooltipTrigger>
          <TooltipContent className="bg-white dark:bg-slate-800 border shadow-md p-2">
            <div className="flex flex-col">
              <div className="flex items-center gap-1">
                <Badge className={getEntityBadgeClass(entity.entity)}>
                  {getEntityIcon(entity.entity)}
                  {entity.entity}
                </Badge>
              </div>
              <div className="text-xs mt-1">
                Confidence: {Math.round(entity.score * 100)}%
              </div>
            </div>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );

    currentIndex = entity.end;
  });

  // Add any remaining text after the last entity
  if (currentIndex < content.length) {
    segments.push(
      <span key="text-end">{content.substring(currentIndex)}</span>
    );
  }

  return (
    <div className="whitespace-pre-line relative">
      {segments}
      
      {hoveredEntity && (
        <div className="fixed bottom-4 right-4 bg-white dark:bg-slate-800 shadow-lg p-3 rounded-lg border z-50 transition-all duration-200 opacity-90 hover:opacity-100">
          <div className="flex items-center gap-2 mb-1">
            <Badge className={getEntityBadgeClass(hoveredEntity.entity)}>
              {getEntityIcon(hoveredEntity.entity)}
              {hoveredEntity.entity}
            </Badge>
            <span className="text-sm opacity-80">
              {Math.round(hoveredEntity.score * 100)}% confidence
            </span>
          </div>
          <p className="text-sm font-medium">{hoveredEntity.word}</p>
        </div>
      )}
    </div>
  );
}

function getEntityIcon(entityType: string): React.ReactNode {
  const iconMap: Record<string, React.ReactNode> = {
    'PROBLEM': <AlertCircle className="h-3 w-3 mr-1" />,
    'TEST': <ActivitySquare className="h-3 w-3 mr-1" />,
    'TREATMENT': <HeartPulse className="h-3 w-3 mr-1" />,
    'MEDICATION': <Pill className="h-3 w-3 mr-1" />,
    'ANATOMY': <ScanFace className="h-3 w-3 mr-1" />,
    'PROCEDURE': <Stethoscope className="h-3 w-3 mr-1" />,
    'DEVICE': <CircuitBoard className="h-3 w-3 mr-1" />,
  };
  
  return iconMap[entityType] || <AlertCircle className="h-3 w-3 mr-1" />;
}

function getEntityBadgeClass(entityType: string): string {
  const typeMap: Record<string, string> = {
    'PROBLEM': 'bg-red-100 text-red-800 border-red-200',
    'TEST': 'bg-blue-100 text-blue-800 border-blue-200',
    'TREATMENT': 'bg-green-100 text-green-800 border-green-200',
    'MEDICATION': 'bg-purple-100 text-purple-800 border-purple-200',
    'ANATOMY': 'bg-yellow-100 text-yellow-800 border-yellow-200',
    'PROCEDURE': 'bg-indigo-100 text-indigo-800 border-indigo-200',
    'DEVICE': 'bg-pink-100 text-pink-800 border-pink-200',
  };
  
  return typeMap[entityType] || 'bg-gray-100 text-gray-800 border-gray-200';
}

function getEntityHighlightClass(entityType: string): string {
  const typeMap: Record<string, string> = {
    'PROBLEM': 'underline decoration-red-500 decoration-2 hover:bg-red-50 cursor-help',
    'TEST': 'underline decoration-blue-500 decoration-2 hover:bg-blue-50 cursor-help',
    'TREATMENT': 'underline decoration-green-500 decoration-2 hover:bg-green-50 cursor-help',
    'MEDICATION': 'underline decoration-purple-500 decoration-2 hover:bg-purple-50 cursor-help',
    'ANATOMY': 'underline decoration-yellow-500 decoration-2 hover:bg-yellow-50 cursor-help',
    'PROCEDURE': 'underline decoration-indigo-500 decoration-2 hover:bg-indigo-50 cursor-help',
    'DEVICE': 'underline decoration-pink-500 decoration-2 hover:bg-pink-50 cursor-help',
  };
  
  return typeMap[entityType] || 'underline decoration-gray-500 decoration-2 hover:bg-gray-50 cursor-help';
}
