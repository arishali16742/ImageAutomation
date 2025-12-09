
'use client';

import type { GeneratedPrompts } from '@/lib/definitions';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ArrowLeft, LoaderCircle, Sparkles } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';

type PromptsDisplayProps = {
  prompts: GeneratedPrompts;
  onGenerateContent: () => void;
  onBack: () => void;
  isGenerating: boolean;
};

export function PromptsDisplay({ prompts, onGenerateContent, onBack, isGenerating }: PromptsDisplayProps) {
  const { promptsWithText, promptsForPhotorealism } = prompts;

  return (
    <div className="space-y-8">
       <div className="flex flex-wrap gap-4 items-center justify-between">
        <Button variant="outline" onClick={onBack} disabled={isGenerating}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Form
        </Button>
        <Button onClick={onGenerateContent} disabled={isGenerating} size="lg">
          {isGenerating ? (
            <>
              <LoaderCircle className="animate-spin mr-2" />
              Generating Content...
            </>
          ) : (
            <>
              <Sparkles className="mr-2" />
              Generate Content
            </>
          )}
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Generated AI Prompts</CardTitle>
          <CardDescription>
            Review the prompts our AI has generated. Click "Generate Content" above when you're ready.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="posters-with-text">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="posters-with-text">Posters with Text ({promptsWithText.length})</TabsTrigger>
              <TabsTrigger value="photorealistic">Photorealistic Images ({promptsForPhotorealism.length})</TabsTrigger>
            </TabsList>
            <TabsContent value="posters-with-text">
                <ScrollArea className="h-96 w-full rounded-md border p-4 mt-4">
                    <div className="space-y-4">
                        {promptsWithText.map((prompt, index) => (
                            <div key={index} className="p-3 bg-muted/50 rounded-lg">
                                <p className="text-sm text-foreground font-mono whitespace-pre-wrap">{prompt}</p>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </TabsContent>
            <TabsContent value="photorealistic">
                <ScrollArea className="h-96 w-full rounded-md border p-4 mt-4">
                    <div className="space-y-4">
                        {promptsForPhotorealism.map((prompt, index) => (
                             <div key={index} className="p-3 bg-muted/50 rounded-lg">
                                <p className="text-sm text-foreground font-mono whitespace-pre-wrap">{prompt}</p>
                            </div>
                        ))}
                    </div>
                </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
