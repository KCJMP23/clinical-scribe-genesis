
import { useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Upload, Database, Download, Search } from "lucide-react";

export function HL7Manager() {
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const [messageFilter, setMessageFilter] = useState("");
  
  const handleSelectMessage = (messageId: string) => {
    setSelectedMessage(messageId);
  };
  
  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageFilter(e.target.value);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">HL7v2 Message Manager</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Manage clinical messages in HL7v2 format
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline">
            <Upload className="mr-1.5 h-4 w-4" />
            Import
          </Button>
          <Button variant="outline">
            <Download className="mr-1.5 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>
      
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input 
          placeholder="Filter messages..."
          className="pl-9"
          value={messageFilter}
          onChange={handleFilterChange}
        />
      </div>
      
      <Tabs defaultValue="browse">
        <TabsList>
          <TabsTrigger value="browse">Browse Messages</TabsTrigger>
          <TabsTrigger value="create">Create Message</TabsTrigger>
          <TabsTrigger value="settings">Store Settings</TabsTrigger>
        </TabsList>
        
        <TabsContent value="browse">
          <div className="grid md:grid-cols-5 gap-6">
            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Message List</CardTitle>
                <CardDescription>
                  Select a message to view its content
                </CardDescription>
              </CardHeader>
              <CardContent className="px-2">
                <div className="space-y-2">
                  <div 
                    className={`flex justify-between items-center p-3 rounded-md cursor-pointer ${
                      selectedMessage === "msg-1" ? "bg-blue-50 dark:bg-blue-900" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                    onClick={() => handleSelectMessage("msg-1")}
                  >
                    <div className="overflow-hidden">
                      <div className="font-medium truncate">ADT^A01 - Patient Admission</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        May 7, 2025 at 10:23 AM
                      </div>
                    </div>
                    <Badge variant="outline">ADT</Badge>
                  </div>
                  
                  <div 
                    className={`flex justify-between items-center p-3 rounded-md cursor-pointer ${
                      selectedMessage === "msg-2" ? "bg-blue-50 dark:bg-blue-900" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                    onClick={() => handleSelectMessage("msg-2")}
                  >
                    <div className="overflow-hidden">
                      <div className="font-medium truncate">ORU^R01 - Observation Result</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        May 6, 2025 at 2:15 PM
                      </div>
                    </div>
                    <Badge variant="outline">ORU</Badge>
                  </div>
                  
                  <div 
                    className={`flex justify-between items-center p-3 rounded-md cursor-pointer ${
                      selectedMessage === "msg-3" ? "bg-blue-50 dark:bg-blue-900" : "hover:bg-slate-50 dark:hover:bg-slate-800"
                    }`}
                    onClick={() => handleSelectMessage("msg-3")}
                  >
                    <div className="overflow-hidden">
                      <div className="font-medium truncate">ORM^O01 - Order Message</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        May 5, 2025 at 9:30 AM
                      </div>
                    </div>
                    <Badge variant="outline">ORM</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="md:col-span-3">
              <CardHeader>
                <CardTitle>Message Details</CardTitle>
                <CardDescription>
                  {selectedMessage ? "View and analyze HL7 message content" : "Select a message to view details"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {selectedMessage ? (
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium mb-1">Message Type</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                          {selectedMessage === "msg-1" ? "ADT^A01" : 
                           selectedMessage === "msg-2" ? "ORU^R01" : "ORM^O01"}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {selectedMessage === "msg-1" ? "Patient Admission" : 
                           selectedMessage === "msg-2" ? "Observation Result" : "Order Message"}
                        </span>
                      </div>
                    </div>
                    
                    <div>
                      <h3 className="text-sm font-medium mb-1">Raw Message</h3>
                      <pre className="bg-slate-50 dark:bg-slate-800 p-3 rounded-md text-xs font-mono overflow-auto h-48">
                        {selectedMessage === "msg-1" ? 
                          `MSH|^~\\&|SENDING_APP|SENDING_FACILITY|RECEIVING_APP|RECEIVING_FACILITY|20250507102300||ADT^A01|MSG00001|P|2.5|
EVN|A01|20250507102300|||
PID|1||12345^^^Hospital^MR||DOE^JOHN^||19700101|M||
PV1||I|2000^2012^01||||004777^GOOD^ROBERT|||||||||V00001||||||||||||||||||Hospital|||||||||20250507102300|` :
                         selectedMessage === "msg-2" ? 
                          `MSH|^~\\&|SENDING_APP|SENDING_FACILITY|RECEIVING_APP|RECEIVING_FACILITY|20250506141500||ORU^R01|MSG00002|P|2.5|
PID|1||12345^^^Hospital^MR||DOE^JOHN^||19700101|M||
ORC|RE||T20250506141500^LAB|||||||||004777^GOOD^ROBERT|||
OBR|1||T20250506141500^LAB|CBC^COMPLETE BLOOD COUNT^L|||20250506141500||||||||20250506141500||004777^GOOD^ROBERT||||||20250506143000|||F||
OBX|1|NM|HGB^HEMOGLOBIN^L||14.5|g/dL|13.0-18.0||||F
OBX|2|NM|WBC^WHITE BLOOD CELLS^L||6.8|10*3/uL|4.5-11.0||||F
OBX|3|NM|PLT^PLATELETS^L||250|10*3/uL|150-450||||F` :
                          `MSH|^~\\&|SENDING_APP|SENDING_FACILITY|RECEIVING_APP|RECEIVING_FACILITY|20250505093000||ORM^O01|MSG00003|P|2.5|
PID|1||12345^^^Hospital^MR||DOE^JOHN^||19700101|M||
PV1||O|||||004777^GOOD^ROBERT|||||||||V00002||
ORC|NW|ORD20250505093000|||||^^^20250505093000^^R||20250505093000|004777^GOOD^ROBERT||
OBR|1|ORD20250505093000||73610^X-RAY ANKLE 3+ VIEWS^C4|||20250505093000|||||||||004777^GOOD^ROBERT|||||||||`}
                      </pre>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <h3 className="text-sm font-medium mb-1">Sender</h3>
                        <div className="text-sm">SENDING_FACILITY</div>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium mb-1">Receiver</h3>
                        <div className="text-sm">RECEIVING_FACILITY</div>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium mb-1">Message Control ID</h3>
                        <div className="text-sm font-mono">
                          {selectedMessage === "msg-1" ? "MSG00001" : 
                           selectedMessage === "msg-2" ? "MSG00002" : "MSG00003"}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="text-sm font-medium mb-1">Version</h3>
                        <div className="text-sm">2.5</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="border rounded-md p-8 flex items-center justify-center">
                    <div className="text-center text-muted-foreground">
                      <Database className="h-24 w-24 mx-auto text-muted-foreground" />
                      <p className="mt-4">Select a message from the list to view details</p>
                    </div>
                  </div>
                )}
              </CardContent>
              {selectedMessage && (
                <CardFooter className="flex justify-end gap-2">
                  <Button variant="outline">Parse Structure</Button>
                  <Button variant="outline">Validate</Button>
                  <Button variant="default">Transform</Button>
                </CardFooter>
              )}
            </Card>
          </div>
        </TabsContent>
        
        <TabsContent value="create">
          <Card>
            <CardHeader>
              <CardTitle>Create HL7v2 Message</CardTitle>
              <CardDescription>
                Compose a new HL7v2 message
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Message Type</label>
                    <select className="w-full rounded-md border border-input bg-background px-3 py-2">
                      <option value="ADT^A01">ADT^A01 - Admission</option>
                      <option value="ADT^A02">ADT^A02 - Transfer</option>
                      <option value="ADT^A03">ADT^A03 - Discharge</option>
                      <option value="ADT^A04">ADT^A04 - Registration</option>
                      <option value="ORU^R01">ORU^R01 - Observation Result</option>
                      <option value="ORM^O01">ORM^O01 - Order</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Sending Facility</label>
                    <Input placeholder="Enter sending facility" />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-1">Receiving Facility</label>
                    <Input placeholder="Enter receiving facility" />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Message Content</label>
                  <Textarea 
                    placeholder="Enter HL7v2 message content..."
                    rows={10}
                    className="font-mono text-sm"
                  />
                </div>
                
                <div className="border rounded-md p-4">
                  <h3 className="text-sm font-medium mb-2">Message Template Helper</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button variant="outline" className="justify-start">
                      ADT^A01 Template
                    </Button>
                    <Button variant="outline" className="justify-start">
                      ORU^R01 Template
                    </Button>
                    <Button variant="outline" className="justify-start">
                      ORM^O01 Template
                    </Button>
                    <Button variant="outline" className="justify-start">
                      MDM^T02 Template
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end gap-2">
              <Button variant="outline">Validate</Button>
              <Button variant="default">Save Message</Button>
            </CardFooter>
          </Card>
        </TabsContent>
        
        <TabsContent value="settings">
          <Card>
            <CardHeader>
              <CardTitle>HL7v2 Store Settings</CardTitle>
              <CardDescription>
                Configure your HL7v2 store settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">HL7v2 Store ID</label>
                  <Input placeholder="projects/my-project/locations/us-central1/datasets/my-dataset/hl7V2Stores/my-hl7-store" />
                </div>
                
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-2">Parser Configuration</h3>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded-md">
                      <span className="text-sm">Allow Null Fields</span>
                      <Button variant="ghost" size="sm">Enabled</Button>
                    </div>
                    
                    <div className="flex items-center justify-between p-2 border rounded-md">
                      <span className="text-sm">Segment Terminator</span>
                      <Button variant="ghost" size="sm">\r</Button>
                    </div>
                  </div>
                </div>
                
                <div className="border-t pt-4">
                  <h3 className="font-medium mb-2">Notification Settings</h3>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded-md">
                      <span className="text-sm">Pub/Sub Topic</span>
                      <Button variant="ghost" size="sm">Configure</Button>
                    </div>
                    
                    <div className="flex items-center justify-between p-2 border rounded-md">
                      <span className="text-sm">Filter Notifications</span>
                      <Button variant="ghost" size="sm">Configure</Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex justify-end">
              <Button>Save Settings</Button>
            </CardFooter>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
