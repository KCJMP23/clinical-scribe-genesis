import React, { useState, useEffect } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { 
  Form, 
  FormControl, 
  FormDescription, 
  FormField, 
  FormItem, 
  FormLabel, 
  FormMessage 
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { fhirService } from '@/services/FhirService';

// Make sure the FhirServerConfig type aligns with usage
export type FhirServerConfigType = {
  id?: string;
  name: string;
  baseUrl: string;
  authType: 'none' | 'basic' | 'token' | 'oauth2';
  username?: string;
  password?: string;
  token?: string;
  clientId?: string;
  clientSecret?: string;
  scope?: string;
};

const serverConfigSchema = z.object({
  name: z.string().min(1, { message: 'Server name is required' }),
  baseUrl: z.string().url({ message: 'Valid URL is required' }),
  authType: z.enum(['none', 'basic', 'token', 'oauth2']),
  username: z.string().optional(),
  password: z.string().optional(),
  token: z.string().optional(),
  clientId: z.string().optional(),
  clientSecret: z.string().optional(),
  scope: z.string().optional()
});

type ServerConfigFormValues = z.infer<typeof serverConfigSchema>;

interface FhirServerConfigProps {
  onConnect?: (connected: boolean) => void;
  savedServers?: FhirServerConfigType[];
  onSaveServer?: (config: FhirServerConfigType) => void;
}

export function FhirServerConfig({ 
  onConnect, 
  savedServers = [],
  onSaveServer 
}: FhirServerConfigProps) {
  const [selectedServer, setSelectedServer] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  
  const form = useForm<ServerConfigFormValues>({
    resolver: zodResolver(serverConfigSchema),
    defaultValues: {
      name: '',
      baseUrl: '',
      authType: 'none',
      username: '',
      password: '',
      token: '',
    },
  });
  
  // When a saved server is selected
  useEffect(() => {
    if (selectedServer) {
      const server = savedServers.find(s => s.id === selectedServer || s.name === selectedServer);
      if (server) {
        form.reset({
          name: server.name,
          baseUrl: server.baseUrl,
          authType: server.authType,
          username: server.username || '',
          password: server.password || '',
          token: server.token || '',
          clientId: server.clientId || '',
          clientSecret: server.clientSecret || '',
          scope: server.scope || ''
        });
      }
    }
  }, [selectedServer, savedServers, form]);
  
  // Check if already connected on component mount
  useEffect(() => {
    const connected = fhirService.isConnected();
    setIsConnected(connected);
    if (connected && onConnect) {
      onConnect(true);
    }
  }, [onConnect]);

  // Handle authentication type change
  const authType = form.watch('authType');
  
  // Connect to FHIR server
  const onSubmit = async (values: ServerConfigFormValues) => {
    setIsConnecting(true);
    try {
      // Ensure baseUrl is treated as required
      const config: FhirServerConfigType = {
        name: values.name,
        baseUrl: values.baseUrl, // This is required by the FhirServerConfigType
        authType: values.authType,
        username: values.username,
        password: values.password,
        token: values.token,
        clientId: values.clientId,
        clientSecret: values.clientSecret,
        scope: values.scope
      };
      
      const connected = fhirService.connectToServer(config);
      setIsConnected(connected);
      
      if (connected) {
        toast.success('Connected to FHIR server successfully');
        
        // Save server configuration if callback provided
        if (onSaveServer) {
          onSaveServer({
            ...config,
            id: crypto.randomUUID()
          });
        }
        
        if (onConnect) {
          onConnect(true);
        }
      } else {
        toast.error('Failed to connect to FHIR server');
        if (onConnect) {
          onConnect(false);
        }
      }
    } catch (error: any) {
      console.error('Connection error:', error);
      toast.error(`Connection failed: ${error.message || 'Unknown error'}`);
      if (onConnect) {
        onConnect(false);
      }
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>FHIR Server Configuration</CardTitle>
        <CardDescription>
          Connect to a FHIR server to export patient data
        </CardDescription>
      </CardHeader>
      <CardContent>
        {savedServers.length > 0 && (
          <div className="mb-4">
            <FormLabel>Saved Servers</FormLabel>
            <Select 
              value={selectedServer || ''} 
              onValueChange={setSelectedServer}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select a saved server" />
              </SelectTrigger>
              <SelectContent>
                {savedServers.map((server) => (
                  <SelectItem key={server.id || server.name} value={server.id || server.name}>
                    {server.name} ({server.baseUrl})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Server Name</FormLabel>
                  <FormControl>
                    <Input placeholder="My FHIR Server" {...field} />
                  </FormControl>
                  <FormDescription>
                    A name to identify this server configuration
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="baseUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Base URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://fhir.example.org/fhir" {...field} />
                  </FormControl>
                  <FormDescription>
                    The base URL of the FHIR server
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="authType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Authentication Type</FormLabel>
                  <Select 
                    onValueChange={field.onChange} 
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select authentication type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      <SelectItem value="basic">Basic Auth</SelectItem>
                      <SelectItem value="token">Bearer Token</SelectItem>
                      <SelectItem value="oauth2">OAuth 2.0</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormDescription>
                    Authentication method required by the server
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {authType === 'basic' && (
              <>
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Username</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}
            
            {authType === 'token' && (
              <FormField
                control={form.control}
                name="token"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Access Token</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            {authType === 'oauth2' && (
              <>
                <FormField
                  control={form.control}
                  name="clientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client ID</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="clientSecret"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client Secret</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="scope"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Scope</FormLabel>
                      <FormControl>
                        <Input placeholder="patient/*.read" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </>
            )}
            
            <div className="flex justify-end">
              <Button 
                type="submit" 
                disabled={isConnecting}
                variant={isConnected ? "outline" : "default"}
              >
                {isConnecting ? 'Connecting...' : isConnected ? 'Reconnect' : 'Connect'}
              </Button>
            </div>
          </form>
        </Form>
        
        {isConnected && (
          <div className="mt-4 p-3 bg-green-50 text-green-700 rounded-md">
            Connected to FHIR server successfully
          </div>
        )}
      </CardContent>
    </Card>
  );
}
