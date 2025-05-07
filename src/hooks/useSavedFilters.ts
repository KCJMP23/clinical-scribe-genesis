
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { AdvancedFilter } from "@/types/collaboration";

export function useSavedFilters(user: any) {
  const [savedFilters, setSavedFilters] = useState<AdvancedFilter[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchSavedFilters();
    }
  }, [user]);

  const fetchSavedFilters = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("saved_filters")
        .select("*")
        .eq("user_id", user.id)
        .eq("filter_type", "job")
        .order("created_at", { ascending: false });
        
      if (error) throw error;
      
      setSavedFilters(data.map(filter => ({
        id: filter.id,
        name: filter.name,
        jobFilter: filter.filter_config?.jobFilter || undefined,
      })));
    } catch (error) {
      console.error("Error fetching saved filters:", error);
    }
  };

  const handleSaveFilter = async (filter: Partial<AdvancedFilter>) => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from("saved_filters")
        .insert({
          name: filter.name,
          user_id: user.id,
          filter_type: "job",
          filter_config: filter
        })
        .select()
        .single();
        
      if (error) throw error;
      
      // Update local state
      setSavedFilters([...savedFilters, {
        id: data.id,
        name: data.name,
        jobFilter: filter.jobFilter
      }]);
      
      toast({
        title: "Filter saved",
        description: `Filter "${filter.name}" has been saved successfully.`
      });
    } catch (error) {
      console.error("Error saving filter:", error);
      toast({
        title: "Failed to save filter",
        description: "An error occurred while saving your filter.",
        variant: "destructive"
      });
    }
  };

  return {
    savedFilters,
    handleSaveFilter,
    refreshSavedFilters: fetchSavedFilters
  };
}
