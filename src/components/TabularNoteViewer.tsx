
import { TabularNoteViewer as NewTabularNoteViewer } from "./note-viewer/TabularNoteViewer";

interface TabularNoteViewerProps {
  patientId: string;
}

export function TabularNoteViewer({ patientId }: TabularNoteViewerProps) {
  return <NewTabularNoteViewer patientId={patientId} />;
}
