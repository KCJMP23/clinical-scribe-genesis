
import React from 'react';
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { SharedJobUser } from '@/types/shared_jobs';

export interface SharedUsersListProps {
  users: SharedJobUser[];
  onRemoveUser: (userId: string) => void;
}

export function SharedUsersList({ users, onRemoveUser }: SharedUsersListProps) {
  if (users.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">This job has not been shared with anyone yet</p>
    );
  }

  return (
    <div className="space-y-2">
      {users.map((user) => (
        <div key={user.id} className="flex items-center justify-between bg-muted/50 p-2 rounded-md">
          <div>
            <p className="text-sm font-medium">{user.email}</p>
            <p className="text-xs text-muted-foreground capitalize">{user.permissions}</p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onRemoveUser(user.id)}
          >
            <Trash2 className="h-4 w-4 text-red-500" />
          </Button>
        </div>
      ))}
    </div>
  );
}
