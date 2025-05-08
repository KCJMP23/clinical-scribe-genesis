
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
      
      // Check if saved_filters table exists
      let filtersData: SavedFilter[] = [];
      
      try {
        // Try to fetch from saved_filters
        const { data, error } = await supabase
          .from('saved_filters')
          .select('*')
          .eq('user_id', user!.id)
          .eq('filter_type', filterType);
          
        if (!error && data) {
          filtersData = data;
        }
      } catch (e) {
        console.error("Error fetching saved filters:", e);
        // saved_filters table might not exist, return empty array
        filtersData = [];
      }
      
      setFilters(filtersData);
    } catch (error) {
      console.error("Error in useSavedFilters:", error);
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

      try {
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
      } catch (e) {
        // If saved_filters table doesn't exist, create it
        console.error("Error saving filter:", e);
        return null;
      }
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
