
import { useState, useRef, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Terminal } from "lucide-react";

interface CliDialogProps {
  trigger?: React.ReactNode;
}

export function CliDialog({ trigger }: CliDialogProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([
    "Google Healthcare API CLI v1.0.0",
    "Type 'help' to see available commands",
    "",
  ]);
  const [currentCommandIndex, setCurrentCommandIndex] = useState(-1);
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  
  const terminalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  
  // Auto-scroll to bottom when history updates
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [history]);
  
  // Focus input when dialog opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);
  
  const processCommand = (cmd: string) => {
    // Add command to history
    setHistory(prev => [...prev, `$ ${cmd}`]);
    
    // Add to command history for up/down navigation
    if (cmd.trim() !== "") {
      setCommandHistory(prev => [...prev, cmd]);
    }
    
    // Reset command index
    setCurrentCommandIndex(-1);
    
    // Process command
    const lowerCmd = cmd.toLowerCase().trim();
    
    if (lowerCmd === "help") {
      setHistory(prev => [
        ...prev,
        "Available commands:",
        "  help                          - Show this help message",
        "  clear                         - Clear the terminal",
        "  list datasets                 - List available datasets",
        "  list stores <dataset-id>      - List data stores in a dataset",
        "  deidentify <source> <target>  - Start a de-identification job",
        "  status <job-id>               - Check job status",
        ""
      ]);
    } else if (lowerCmd === "clear") {
      setHistory(["Google Healthcare API CLI v1.0.0", "Type 'help' to see available commands", ""]);
    } else if (lowerCmd.startsWith("list datasets")) {
      setHistory(prev => [
        ...prev,
        "Available datasets:",
        "  dataset-1 (us-central1)",
        "  dataset-2 (us-west1)",
        "  ehr-dataset (us-east1)",
        ""
      ]);
    } else if (lowerCmd.startsWith("list stores")) {
      const parts = cmd.split(" ");
      const datasetId = parts.length > 2 ? parts[2] : "undefined";
      
      if (datasetId === "dataset-1") {
        setHistory(prev => [
          ...prev,
          `Stores in dataset '${datasetId}':`,
          "  FHIR Stores:",
          "    fhir-store-1",
          "  DICOM Stores:",
          "    dicom-store-1",
          "  HL7v2 Stores:",
          "    hl7-store-1",
          ""
        ]);
      } else if (datasetId === "dataset-2") {
        setHistory(prev => [
          ...prev,
          `Stores in dataset '${datasetId}':`,
          "  FHIR Stores:",
          "    fhir-store-2",
          "  DICOM Stores:",
          "    No DICOM stores found",
          "  HL7v2 Stores:",
          "    No HL7v2 stores found",
          ""
        ]);
      } else {
        setHistory(prev => [...prev, `Error: Dataset '${datasetId}' not found`, ""]);
      }
    } else if (lowerCmd.startsWith("deidentify")) {
      setHistory(prev => [
        ...prev,
        "Starting de-identification job...",
        "Job started with ID: job-1683024598742",
        ""
      ]);
    } else if (lowerCmd.startsWith("status")) {
      const parts = cmd.split(" ");
      const jobId = parts.length > 1 ? parts[1] : "undefined";
      
      if (jobId === "job-1683024598742") {
        setHistory(prev => [
          ...prev,
          `Status for job '${jobId}':`,
          "  Status: RUNNING",
          "  Progress: 45%",
          "  Created: 2025-05-07T10:23:00Z",
          ""
        ]);
      } else {
        setHistory(prev => [...prev, `Error: Job '${jobId}' not found`, ""]);
      }
    } else if (cmd.trim() !== "") {
      setHistory(prev => [...prev, `Command not found: ${cmd}`, "Type 'help' to see available commands", ""]);
    } else {
      setHistory(prev => [...prev, ""]);
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      processCommand(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = currentCommandIndex < commandHistory.length - 1 
          ? currentCommandIndex + 1 
          : currentCommandIndex;
        setCurrentCommandIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || "");
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (currentCommandIndex > 0) {
        const newIndex = currentCommandIndex - 1;
        setCurrentCommandIndex(newIndex);
        setInput(commandHistory[commandHistory.length - 1 - newIndex] || "");
      } else if (currentCommandIndex === 0) {
        setCurrentCommandIndex(-1);
        setInput("");
      }
    }
  };
  
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="ghost" size="icon" className="h-9 w-9">
            <Terminal className="h-4 w-4" />
            <span className="sr-only">Open Healthcare API CLI</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[700px] p-0 gap-0">
        <DialogHeader className="px-6 py-3 border-b">
          <DialogTitle>Healthcare API Command Line Interface</DialogTitle>
          <DialogDescription>
            Access Google Healthcare API features through command line
          </DialogDescription>
        </DialogHeader>
        
        <div className="bg-black text-green-400 font-mono text-sm p-4 h-96">
          <div 
            ref={terminalRef}
            className="h-[calc(100%-28px)] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-900"
          >
            {history.map((line, i) => (
              <div key={i} className="whitespace-pre-wrap break-all">
                {line}
              </div>
            ))}
          </div>
          
          <div className="flex items-center mt-2">
            <span className="text-green-400 mr-2">$</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              className="bg-transparent text-green-400 flex-1 outline-none"
              autoComplete="off"
              autoFocus
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
