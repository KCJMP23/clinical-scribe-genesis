
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Brain, RefreshCw } from "lucide-react";

interface AILearningPanelProps {
  isApplyingEnhancement: boolean;
  onApplyLearning: () => Promise<void>;
}

export function AILearningPanel({ isApplyingEnhancement, onApplyLearning }: AILearningPanelProps) {
  return (
    <Card className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
      <CardHeader className="py-3 px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-blue-800 dark:text-blue-300 flex items-center">
            <Brain className="h-4 w-4 mr-2" />
            AI Learning System
          </CardTitle>
          <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
            Beta
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="py-2 px-4">
        <div className="text-sm text-blue-700 dark:text-blue-400">
          <p>The AI learning system adapts to your editing style. Each edit helps train the system to automatically apply your preferences to future notes.</p>
          <div className="flex justify-end mt-2">
            <Button 
              size="sm"
              variant="outline"
              className="bg-white dark:bg-blue-900"
              disabled={isApplyingEnhancement}
              onClick={onApplyLearning}
            >
              {isApplyingEnhancement ? (
                <>
                  <RefreshCw className="mr-2 h-3 w-3 animate-spin" />
                  Enhancing...
                </>
              ) : (
                <>
                  <Brain className="mr-2 h-3 w-3" />
                  Auto-Enhance
                </>
              )}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
