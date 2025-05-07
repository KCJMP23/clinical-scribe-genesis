
import React from 'react';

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
      <span
        key={`entity-${idx}`}
        className={getEntityHighlightClass(entity.entity)}
        title={`${entity.entity} (confidence: ${Math.round(entity.score * 100)}%)`}
      >
        {entityText}
      </span>
    );

    currentIndex = entity.end;
  });

  // Add any remaining text after the last entity
  if (currentIndex < content.length) {
    segments.push(
      <span key="text-end">{content.substring(currentIndex)}</span>
    );
  }

  return <div className="whitespace-pre-line">{segments}</div>;
}

function getEntityHighlightClass(entityType: string): string {
  const typeMap: Record<string, string> = {
    'PROBLEM': 'underline decoration-red-500 decoration-2 hover:bg-red-50',
    'TEST': 'underline decoration-blue-500 decoration-2 hover:bg-blue-50',
    'TREATMENT': 'underline decoration-green-500 decoration-2 hover:bg-green-50',
    'MEDICATION': 'underline decoration-purple-500 decoration-2 hover:bg-purple-50',
    'ANATOMY': 'underline decoration-yellow-500 decoration-2 hover:bg-yellow-50',
    'PROCEDURE': 'underline decoration-indigo-500 decoration-2 hover:bg-indigo-50',
    'DEVICE': 'underline decoration-pink-500 decoration-2 hover:bg-pink-50',
  };
  
  return typeMap[entityType] || 'underline decoration-gray-500 decoration-2 hover:bg-gray-50';
}
