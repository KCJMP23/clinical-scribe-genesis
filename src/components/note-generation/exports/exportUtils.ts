
export function getContentType(format: string): string {
  switch (format) {
    case 'json': return 'application/json';
    case 'csv': return 'text/csv';
    case 'text': return 'text/plain';
    default: return 'text/plain';
  }
}

export function formatNotesAsJson(notes: any[], includePatientInfo: boolean): string {
  const exportData = includePatientInfo 
    ? notes 
    : notes.map(note => ({ 
        id: note.id, 
        title: note.title, 
        content: note.content, 
        type: note.type,
        created_at: note.created_at
      }));
  
  return JSON.stringify(exportData, null, 2);
}

export function formatNotesAsCsv(notes: any[], includePatientInfo: boolean): string {
  let csvRows: string[][] = [];
  
  if (includePatientInfo) {
    csvRows = [
      ["Note ID", "Note Title", "Note Type", "Content", "Created At", "Patient ID", "Patient Name", "MRN", "Gender", "DOB"]
    ];
    
    notes.forEach(note => {
      csvRows.push([
        note.id,
        note.title,
        note.type,
        note.content.replace(/\n/g, ' ').replace(/"/g, '""'),
        new Date(note.created_at).toLocaleDateString(),
        note.patient_id,
        `${note.patients.first_name} ${note.patients.last_name}`,
        note.patients.mrn,
        note.patients.gender,
        new Date(note.patients.date_of_birth).toLocaleDateString()
      ]);
    });
  } else {
    csvRows = [
      ["Note ID", "Note Title", "Note Type", "Content", "Created At"]
    ];
    
    notes.forEach(note => {
      csvRows.push([
        note.id,
        note.title,
        note.type,
        note.content.replace(/\n/g, ' ').replace(/"/g, '""'),
        new Date(note.created_at).toLocaleDateString()
      ]);
    });
  }
  
  return csvRows.map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
}

export function formatNotesAsText(notes: any[], includePatientInfo: boolean): string {
  return notes.map(note => {
    let content = `--- ${note.title} (${note.type}) ---\n\n${note.content}\n\n`;
    if (includePatientInfo) {
      content += `Patient: ${note.patients.first_name} ${note.patients.last_name}\n`;
      content += `MRN: ${note.patients.mrn}\n`;
      content += `Gender: ${note.patients.gender}\n`;
      content += `DOB: ${new Date(note.patients.date_of_birth).toLocaleDateString()}\n`;
    }
    content += `Created: ${new Date(note.created_at).toLocaleString()}\n`;
    content += "---------------------------------------------\n\n";
    return content;
  }).join('');
}

export function downloadExportedNotes(content: string, fileName: string, contentType: string): void {
  const blob = new Blob([content], { type: contentType });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
