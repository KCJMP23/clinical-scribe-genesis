
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

export interface SavedFilter {
  id: string;
  user_id: string;
  name: string;
  filter_type: string;
  filter_data: Record<string, any>;
  created_at: string;
}

export function useSavedFilters(filterType: string) {
  const [filters, setFilters] = useState<SavedFilter[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchFilters();
    } else {
      setFilters([]);
      setLoading(false);
    }
  }, [user, filterType]);

  const fetchFilters = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('saved_filters')
        .select('*')
        .eq('user_id', user!.id)
        .eq('filter_type', filterType);
        
      if (error) throw error;
      
      setFilters(data as SavedFilter[]);
    } catch (error) {
      console.error("Error fetching saved filters:", error);
      toast({
        variant: "destructive",
        title: "Error fetching filters",
        description: "Could not load your saved filters"
      });
      setFilters([]);
    } finally {
      setLoading(false);
    }
  };

  const saveFilter = async (name: string, filterData: Record<string, any>) => {
    try {
      if (!user) {
        toast({
          variant: "destructive",
          title: "Authentication required",
          description: "You must be logged in to save filters",
        });
        return null;
      }

      const newFilter = {
        user_id: user.id,
        name,
        filter_type: filterType,
        filter_data: filterData,
      };
      
      const { data, error } = await supabase
        .from('saved_filters')
        .insert([newFilter])
        .select()
        .single();
        
      if (error) throw error;
      
      setFilters(prev => [...prev, data as SavedFilter]);
      
      toast({
        title: "Filter saved",
        description: `"${name}" has been saved`,
      });
      
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error saving filter",
        description: error.message,
      });
      return null;
    }
  };

  const deleteFilter = async (filterId: string) => {
    try {
      const { error } = await supabase
        .from('saved_filters')
        .delete()
        .eq('id', filterId)
        .eq('user_id', user!.id);
        
      if (error) throw error;
      
      setFilters(prev => prev.filter(f => f.id !== filterId));
      
      toast({
        title: "Filter deleted",
        description: "The filter has been removed",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error deleting filter",
        description: error.message,
      });
    }
  };

  return {
    filters,
    loading,
    saveFilter,
    deleteFilter,
    refreshFilters: fetchFilters,
  };
}
