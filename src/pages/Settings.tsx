
import React, { useState, useEffect } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { ActionButton } from "@/components/ui/action-button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { SaveIcon } from "lucide-react";

// Define preference types to store in filter_data field
interface UserPreferences {
  appearance: {
    theme: "light" | "dark" | "system";
    reduceAnimations: boolean;
    highContrastUI: boolean;
  };
  accessibility: {
    largeText: boolean;
    screenReader: boolean;
    keyboardNavigation: boolean;
  };
  notifications: {
    emailAlerts: boolean;
    jobCompletionAlert: boolean;
    newFeatureNotifications: boolean;
  };
  [key: string]: any; // Add index signature to make compatible with Json type
}

const defaultPreferences: UserPreferences = {
  appearance: {
    theme: "system",
    reduceAnimations: false,
    highContrastUI: false,
  },
  accessibility: {
    largeText: false,
    screenReader: false,
    keyboardNavigation: true,
  },
  notifications: {
    emailAlerts: true,
    jobCompletionAlert: true,
    newFeatureNotifications: true,
  }
};

const Settings = () => {
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences);
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      loadUserPreferences();
    }
  }, [user]);

  const loadUserPreferences = async () => {
    if (!user) return;

    try {
      // Use saved_filters table to store preferences with a filter_type of "user_preferences"
      const { data, error } = await supabase
        .from("saved_filters")
        .select("*")
        .eq("user_id", user.id)
        .eq("filter_type", "user_preferences")
        .maybeSingle();

      if (error) throw error;
      
      if (data && data.filter_data) {
        // Use the filter_data field to store preferences
        const storedPrefs = data.filter_data as Record<string, any>;
        
        // Validate the structure before assigning
        if (
          storedPrefs.appearance && 
          storedPrefs.accessibility && 
          storedPrefs.notifications
        ) {
          // Safe type assertion after validation
          setPreferences({
            appearance: storedPrefs.appearance,
            accessibility: storedPrefs.accessibility,
            notifications: storedPrefs.notifications
          } as UserPreferences);
        }
      }
    } catch (error) {
      console.error("Error loading user preferences:", error);
      toast({
        variant: "destructive",
        title: "Failed to load preferences",
        description: "Your preferences could not be loaded. Default settings are applied."
      });
    }
  };

  const savePreferences = async () => {
    if (!user) return;

    setSaving(true);
    
    try {
      // Use saved_filters table with filter_type="user_preferences"
      const { data: existingPref, error: fetchError } = await supabase
        .from("saved_filters")
        .select("id")
        .eq("user_id", user.id)
        .eq("filter_type", "user_preferences")
        .maybeSingle();
        
      if (fetchError) throw fetchError;
      
      // Convert preferences to a plain object for JSON compatibility
      const preferencesJson = {
        appearance: preferences.appearance,
        accessibility: preferences.accessibility,
        notifications: preferences.notifications
      };
      
      if (existingPref) {
        // Update existing preferences
        const { error } = await supabase
          .from("saved_filters")
          .update({
            filter_data: preferencesJson,
            updated_at: new Date().toISOString()
          })
          .eq("id", existingPref.id);
          
        if (error) throw error;
      } else {
        // Insert new preferences
        const { error } = await supabase
          .from("saved_filters")
          .insert({
            name: "User Preferences",
            user_id: user.id,
            filter_type: "user_preferences",
            filter_data: preferencesJson
          });
          
        if (error) throw error;
      }
      
      toast({
        title: "Preferences saved",
        description: "Your settings have been updated successfully."
      });
    } catch (error) {
      console.error("Error saving preferences:", error);
      toast({
        variant: "destructive",
        title: "Failed to save preferences",
        description: "Your settings could not be saved. Please try again."
      });
    } finally {
      setSaving(false);
    }
  };

  // Handle preference changes
  const updatePreference = (
    section: keyof UserPreferences,
    key: string,
    value: any
  ) => {
    setPreferences((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value
      }
    }));
  };

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Settings</h1>
          <p className="page-description">
            Customize your experience and manage account preferences
          </p>
        </div>

        <div className="content-section">
          <Card>
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>User Preferences</span>
                <ActionButton 
                  color="primary"
                  isLoading={saving}
                  loadingText="Saving..."
                  onClick={savePreferences}
                  icon={<SaveIcon className="h-4 w-4" />}
                >
                  Save Changes
                </ActionButton>
              </CardTitle>
              <CardDescription>
                Configure application settings and preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="appearance">
                <TabsList className="mb-4">
                  <TabsTrigger value="appearance">Appearance</TabsTrigger>
                  <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
                  <TabsTrigger value="notifications">Notifications</TabsTrigger>
                </TabsList>
                
                <TabsContent value="appearance" className="space-y-4">
                  <div className="space-y-6">
                    <div>
                      <Label htmlFor="theme" className="text-base">Theme</Label>
                      <Select 
                        value={preferences.appearance.theme} 
                        onValueChange={(value) => 
                          updatePreference('appearance', 'theme', value)
                        }
                      >
                        <SelectTrigger id="theme" className="w-[200px] mt-2">
                          <SelectValue placeholder="Select a theme" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="light">Light</SelectItem>
                          <SelectItem value="dark">Dark</SelectItem>
                          <SelectItem value="system">System Default</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="animations" className="text-base">Reduce animations</Label>
                      <Switch 
                        id="animations"
                        checked={preferences.appearance.reduceAnimations}
                        onCheckedChange={(checked) => 
                          updatePreference('appearance', 'reduceAnimations', checked)
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <Label htmlFor="highContrast" className="text-base">High contrast UI</Label>
                      <Switch 
                        id="highContrast"
                        checked={preferences.appearance.highContrastUI}
                        onCheckedChange={(checked) => 
                          updatePreference('appearance', 'highContrastUI', checked)
                        }
                      />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="accessibility" className="space-y-4">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="largeText" className="text-base">Larger text size</Label>
                      <Switch 
                        id="largeText"
                        checked={preferences.accessibility.largeText}
                        onCheckedChange={(checked) => 
                          updatePreference('accessibility', 'largeText', checked)
                        }
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="screenReader" className="text-base">Screen reader optimization</Label>
                      <Switch 
                        id="screenReader"
                        checked={preferences.accessibility.screenReader}
                        onCheckedChange={(checked) => 
                          updatePreference('accessibility', 'screenReader', checked)
                        }
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="keyboard" className="text-base">Enhanced keyboard navigation</Label>
                      <Switch 
                        id="keyboard"
                        checked={preferences.accessibility.keyboardNavigation}
                        onCheckedChange={(checked) => 
                          updatePreference('accessibility', 'keyboardNavigation', checked)
                        }
                      />
                    </div>
                  </div>
                </TabsContent>
                
                <TabsContent value="notifications" className="space-y-4">
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="emailAlerts" className="text-base">Email notifications</Label>
                      <Switch 
                        id="emailAlerts"
                        checked={preferences.notifications.emailAlerts}
                        onCheckedChange={(checked) => 
                          updatePreference('notifications', 'emailAlerts', checked)
                        }
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="jobCompletion" className="text-base">
                        <div>
                          <div>Job completion alerts</div>
                          <p className="text-sm text-muted-foreground">
                            Get notified when generation jobs complete
                          </p>
                        </div>
                      </Label>
                      <Switch 
                        id="jobCompletion"
                        checked={preferences.notifications.jobCompletionAlert}
                        onCheckedChange={(checked) => 
                          updatePreference('notifications', 'jobCompletionAlert', checked)
                        }
                      />
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <Label htmlFor="newFeatures" className="text-base">
                        <div>
                          <div>New feature announcements</div>
                          <p className="text-sm text-muted-foreground">
                            Stay updated on new capabilities
                          </p>
                        </div>
                      </Label>
                      <Switch 
                        id="newFeatures"
                        checked={preferences.notifications.newFeatureNotifications}
                        onCheckedChange={(checked) => 
                          updatePreference('notifications', 'newFeatureNotifications', checked)
                        }
                      />
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Settings;
