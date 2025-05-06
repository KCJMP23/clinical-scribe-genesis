
import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Check, Save } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";

const appearanceFormSchema = z.object({
  theme: z.enum(["light", "dark", "system"], {
    required_error: "Please select a theme.",
  }),
  fontFamily: z.enum(["system", "inter", "mono", "serif"], {
    required_error: "Please select a font family.",
  }),
  fontSize: z.enum(["sm", "md", "lg", "xl"], {
    required_error: "Please select a font size.",
  }),
});

const notificationFormSchema = z.object({
  emailNotifications: z.boolean().default(true),
  pushNotifications: z.boolean().default(false),
  notifyOnCompletion: z.boolean().default(true),
  notifyOnError: z.boolean().default(true),
  dailySummary: z.boolean().default(false),
  weeklyReport: z.boolean().default(true),
});

export default function Settings() {
  const [isAppearanceSaving, setIsAppearanceSaving] = useState(false);
  const [isNotificationSaving, setIsNotificationSaving] = useState(false);
  const [isGenerationSaving, setIsGenerationSaving] = useState(false);
  const [isAccountSaving, setIsAccountSaving] = useState(false);
  const { toast } = useToast();
  const { user } = useAuth();

  const appearanceForm = useForm<z.infer<typeof appearanceFormSchema>>({
    resolver: zodResolver(appearanceFormSchema),
    defaultValues: {
      theme: "system",
      fontFamily: "inter",
      fontSize: "md",
    },
  });

  const notificationForm = useForm<z.infer<typeof notificationFormSchema>>({
    resolver: zodResolver(notificationFormSchema),
    defaultValues: {
      emailNotifications: true,
      pushNotifications: false,
      notifyOnCompletion: true,
      notifyOnError: true,
      dailySummary: false,
      weeklyReport: true,
    },
  });

  async function onAppearanceSubmit(data: z.infer<typeof appearanceFormSchema>) {
    setIsAppearanceSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (user) {
        await supabase.from('preferences').upsert({
          user_id: user.id,
          appearance: data
        }, { onConflict: 'user_id' });
      }
      
      toast({
        title: "Appearance settings saved",
        description: "Your appearance preferences have been updated.",
      });
    } catch (error) {
      toast({
        title: "Failed to save settings",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsAppearanceSaving(false);
    }
  }

  async function onNotificationSubmit(data: z.infer<typeof notificationFormSchema>) {
    setIsNotificationSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (user) {
        await supabase.from('preferences').upsert({
          user_id: user.id,
          notifications: data
        }, { onConflict: 'user_id' });
      }
      
      toast({
        title: "Notification settings saved",
        description: "Your notification preferences have been updated.",
      });
    } catch (error) {
      toast({
        title: "Failed to save settings",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsNotificationSaving(false);
    }
  }

  async function saveGenerationSettings() {
    setIsGenerationSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      if (user) {
        // Save generation settings
        // Implementation depends on the specific generation settings structure
      }
      
      toast({
        title: "Generation settings saved",
        description: "Your default generation settings have been updated.",
      });
    } catch (error) {
      toast({
        title: "Failed to save settings",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsGenerationSaving(false);
    }
  }

  async function saveAccountSettings() {
    setIsAccountSaving(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast({
        title: "Account settings saved",
        description: "Your account information has been updated.",
      });
    } catch (error) {
      toast({
        title: "Failed to save settings",
        description: "Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsAccountSaving(false);
    }
  }

  return (
    <Layout>
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Settings</h1>
          <p className="page-description">
            Configure your preferences, notifications, and default generation settings
          </p>
        </div>
        
        <Tabs defaultValue="generation">
          <TabsList className="mb-4">
            <TabsTrigger value="generation">Generation Settings</TabsTrigger>
            <TabsTrigger value="appearance">Appearance</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="account">Account Settings</TabsTrigger>
          </TabsList>
          
          <TabsContent value="generation" className="space-y-4">
            <Card className="frosted-panel">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  AI Model Configuration
                  <Badge variant="outline" className="ml-2">Pro Feature</Badge>
                </CardTitle>
                <CardDescription>
                  Configure which AI models to use for note generation
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="soapModel">SOAP Notes Model</Label>
                    <Select defaultValue="gpt-4">
                      <SelectTrigger id="soapModel">
                        <SelectValue placeholder="Select model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4">GPT-4o</SelectItem>
                        <SelectItem value="claude-3">Claude 3 Opus</SelectItem>
                        <SelectItem value="llama-3">Llama 3 70B</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="radiologyModel">Radiology Reports Model</Label>
                    <Select defaultValue="claude-3">
                      <SelectTrigger id="radiologyModel">
                        <SelectValue placeholder="Select model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4">GPT-4o</SelectItem>
                        <SelectItem value="claude-3">Claude 3 Opus</SelectItem>
                        <SelectItem value="llama-3">Llama 3 70B</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="dischargeModel">Discharge Notes Model</Label>
                    <Select defaultValue="gpt-4">
                      <SelectTrigger id="dischargeModel">
                        <SelectValue placeholder="Select model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4">GPT-4o</SelectItem>
                        <SelectItem value="claude-3">Claude 3 Opus</SelectItem>
                        <SelectItem value="llama-3">Llama 3 70B</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="hpModel">History & Physical Model</Label>
                    <Select defaultValue="llama-3">
                      <SelectTrigger id="hpModel">
                        <SelectValue placeholder="Select model" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="gpt-4">GPT-4o</SelectItem>
                        <SelectItem value="claude-3">Claude 3 Opus</SelectItem>
                        <SelectItem value="llama-3">Llama 3 70B</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="frosted-panel">
              <CardHeader>
                <CardTitle>Default Generation Settings</CardTitle>
                <CardDescription>
                  Configure default settings for new generation runs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between space-x-2">
                  <Label htmlFor="auto-imaging">Auto-generate imaging reports</Label>
                  <Switch id="auto-imaging" defaultChecked />
                </div>
                <div className="flex items-center justify-between space-x-2">
                  <Label htmlFor="auto-labs">Auto-generate lab results</Label>
                  <Switch id="auto-labs" defaultChecked />
                </div>
                <div className="flex items-center justify-between space-x-2">
                  <Label htmlFor="enhanced-detail">Enhanced clinical detail level</Label>
                  <Switch id="enhanced-detail" defaultChecked />
                </div>
                <div className="flex items-center justify-between space-x-2">
                  <Label htmlFor="auto-save">Auto-save generation results</Label>
                  <Switch id="auto-save" defaultChecked />
                </div>

                <div className="space-y-2 mt-4">
                  <Label htmlFor="defaultNoteType">Default Note Type</Label>
                  <Select defaultValue="SOAP Note">
                    <SelectTrigger id="defaultNoteType">
                      <SelectValue placeholder="Select default note type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SOAP Note">SOAP Note</SelectItem>
                      <SelectItem value="Progress Note">Progress Note</SelectItem>
                      <SelectItem value="H&P">History & Physical (H&P)</SelectItem>
                      <SelectItem value="Discharge Summary">Discharge Summary</SelectItem>
                      <SelectItem value="Radiology Report">Radiology Report</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="detailLevel">Default Detail Level</Label>
                  <Select defaultValue="medium">
                    <SelectTrigger id="detailLevel">
                      <SelectValue placeholder="Select detail level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low (Brief)</SelectItem>
                      <SelectItem value="medium">Medium (Standard)</SelectItem>
                      <SelectItem value="high">High (Comprehensive)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="pt-2">
                  <Button 
                    onClick={saveGenerationSettings} 
                    disabled={isGenerationSaving}
                  >
                    {isGenerationSaving ? (
                      <>Saving...</>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Save Settings
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="appearance" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Appearance</CardTitle>
                <CardDescription>
                  Customize how the application looks and feels
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...appearanceForm}>
                  <form onSubmit={appearanceForm.handleSubmit(onAppearanceSubmit)} className="space-y-6">
                    <FormField
                      control={appearanceForm.control}
                      name="theme"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Theme</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a theme" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="light">Light</SelectItem>
                              <SelectItem value="dark">Dark</SelectItem>
                              <SelectItem value="system">System</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Select the theme for the application interface
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={appearanceForm.control}
                      name="fontFamily"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Font Family</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a font family" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="system">System Default</SelectItem>
                              <SelectItem value="inter">Inter</SelectItem>
                              <SelectItem value="mono">Monospace</SelectItem>
                              <SelectItem value="serif">Serif</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Choose your preferred font family for text
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={appearanceForm.control}
                      name="fontSize"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Font Size</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            defaultValue={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select a font size" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="sm">Small</SelectItem>
                              <SelectItem value="md">Medium</SelectItem>
                              <SelectItem value="lg">Large</SelectItem>
                              <SelectItem value="xl">Extra Large</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormDescription>
                            Adjust the size of text throughout the application
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <Button 
                      type="submit"
                      disabled={isAppearanceSaving}
                    >
                      {isAppearanceSaving ? (
                        <>Saving...</>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save Appearance
                        </>
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="notifications" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>
                  Manage how and when you receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...notificationForm}>
                  <form onSubmit={notificationForm.handleSubmit(onNotificationSubmit)} className="space-y-6">
                    <div className="space-y-4">
                      <FormField
                        control={notificationForm.control}
                        name="emailNotifications"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center space-x-2">
                            <div>
                              <FormLabel>Email Notifications</FormLabel>
                              <FormDescription>
                                Receive notifications via email
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={notificationForm.control}
                        name="pushNotifications"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center space-x-2">
                            <div>
                              <FormLabel>Push Notifications</FormLabel>
                              <FormDescription>
                                Receive push notifications in browser
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={notificationForm.control}
                        name="notifyOnCompletion"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center space-x-2">
                            <div>
                              <FormLabel>Generation Completion</FormLabel>
                              <FormDescription>
                                Notify when a generation job is completed
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={notificationForm.control}
                        name="notifyOnError"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center space-x-2">
                            <div>
                              <FormLabel>Generation Errors</FormLabel>
                              <FormDescription>
                                Notify when a generation job encounters an error
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={notificationForm.control}
                        name="dailySummary"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center space-x-2">
                            <div>
                              <FormLabel>Daily Summary</FormLabel>
                              <FormDescription>
                                Receive a daily summary of activity
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={notificationForm.control}
                        name="weeklyReport"
                        render={({ field }) => (
                          <FormItem className="flex justify-between items-center space-x-2">
                            <div>
                              <FormLabel>Weekly Report</FormLabel>
                              <FormDescription>
                                Receive a weekly report with analytics
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch 
                                checked={field.value} 
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    
                    <Button 
                      type="submit"
                      disabled={isNotificationSaving}
                    >
                      {isNotificationSaving ? (
                        <>Saving...</>
                      ) : (
                        <>
                          <Save className="mr-2 h-4 w-4" />
                          Save Notification Preferences
                        </>
                      )}
                    </Button>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="account" className="space-y-4">
            <Card className="frosted-panel">
              <CardHeader>
                <CardTitle>Account Information</CardTitle>
                <CardDescription>
                  Update your account details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input id="name" placeholder="Your name" defaultValue="Dr. Jane Smith" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" placeholder="Your email" defaultValue="jane.smith@example.com" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="organization">Organization</Label>
                  <Input id="organization" placeholder="Your organization" defaultValue="Memorial Medical Center" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role</Label>
                  <Select defaultValue="physician">
                    <SelectTrigger id="role">
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="physician">Physician</SelectItem>
                      <SelectItem value="nurse">Nurse</SelectItem>
                      <SelectItem value="admin">Administrator</SelectItem>
                      <SelectItem value="researcher">Researcher</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="pt-2">
                  <Button 
                    onClick={saveAccountSettings} 
                    disabled={isAccountSaving}
                  >
                    {isAccountSaving ? (
                      <>Updating...</>
                    ) : (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Update Account
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            <Card className="frosted-panel">
              <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>
                  Manage your account security
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="current-password">Current Password</Label>
                  <Input id="current-password" type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <Input id="new-password" type="password" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <Input id="confirm-password" type="password" />
                </div>
                
                <div className="pt-2">
                  <Button>Change Password</Button>
                </div>

                <div className="mt-6 pt-4 border-t">
                  <h3 className="text-base font-medium mb-2">Two-Factor Authentication</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Add an extra layer of security to your account by enabling two-factor authentication.
                  </p>
                  <div className="flex items-center space-x-2">
                    <Switch id="2fa" />
                    <Label htmlFor="2fa">Enable Two-Factor Authentication</Label>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t">
                  <h3 className="text-base font-medium mb-2">Session Management</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Manage and revoke access from other devices and locations.
                  </p>
                  <Button variant="outline">View Active Sessions</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
