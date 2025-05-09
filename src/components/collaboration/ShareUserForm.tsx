
import React, { useState } from 'react';
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserPlus } from "lucide-react";

export interface ShareUserFormProps {
  onShare: (email: string, permission: string) => Promise<void>;
  isSubmitting: boolean;
}

export function ShareUserForm({ onShare, isSubmitting }: ShareUserFormProps) {
  const [email, setEmail] = useState<string>("");
  const [permission, setPermission] = useState<string>("view");

  const handleSubmit = async () => {
    await onShare(email, permission);
    setEmail("");
  };

  return (
    <div className="flex items-center gap-2">
      <Input
        placeholder="Email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="flex-grow"
      />
      <Select
        value={permission}
        onValueChange={setPermission}
      >
        <SelectTrigger className="w-[100px]">
          <SelectValue placeholder="Permission" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="view">View</SelectItem>
          <SelectItem value="edit">Edit</SelectItem>
          <SelectItem value="admin">Admin</SelectItem>
        </SelectContent>
      </Select>
      <Button 
        onClick={handleSubmit} 
        size="sm" 
        disabled={isSubmitting}
      >
        <UserPlus className="h-4 w-4 mr-1" />
        Share
      </Button>
    </div>
  );
}
