
import { TabularNoteViewer as NewTabularNoteViewer } from "./note-viewer/TabularNoteViewer";

interface TabularNoteViewerProps {
  patientId: string;
}

export function TabularNoteViewer({ patientId }: TabularNoteViewerProps) {
  return <NewTabularNoteViewer patientId={patientId} />;
}

// Re-export the TabType for broader use
export type { TabType } from "@/hooks/useNoteViewer";
