
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Patient {
  id: string;
  name: string;
  mrn: string;
}

export function useFetchPatients() {
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [patients, setPatients] = useState<Array<{ id: string; name: string; mrn: string }>>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch patients when component mounts
  useEffect(() => {
    async function fetchPatients() {
      try {
        const { data, error } = await supabase
          .from("patients")
          .select("id, first_name, last_name, mrn")
          .order("last_name", { ascending: true });

        if (error) {
          throw error;
        }

        const formattedPatients = data.map((patient) => ({
          id: patient.id,
          name: `${patient.last_name}, ${patient.first_name}`,
          mrn: patient.mrn,
        }));

        setPatients(formattedPatients);

        // Auto-select first patient if available
        if (formattedPatients.length > 0) {
          setSelectedPatient(formattedPatients[0].id);
        }
      } catch (error) {
        console.error("Error fetching patients:", error);
      } finally {
        setIsLoading(false);
      }
    }

    fetchPatients();
  }, []);

  return { patients, isLoading, selectedPatient, setSelectedPatient };
}
