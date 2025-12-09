
'use client';

import { useState } from 'react';
import { PackageForm } from '@/components/package-form';
import { ResultsDisplay } from '@/components/results-display';
import { generatePromptsAction, generateImagesAndCaptionsAction } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { GenerationState, PackageDetails, GeneratedPrompts } from '@/lib/definitions';
import { Skeleton } from '@/components/ui/skeleton';
import { Bot, ServerCrash, Wand2, LoaderCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { PromptsDisplay } from '@/components/prompts-display';

function LoadingState() {
  return (
    <div className="space-y-8 animate-pulse">
       <div className="flex justify-between items-center">
        <Skeleton className="h-10 w-48" />
        <div className="flex gap-2">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-10 w-48" />
        </div>
      </div>
       <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="space-y-4">
            <Skeleton className="h-96 w-full" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
        <div className="md:col-span-2 lg:col-span-3 space-y-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-24 w-full" />
        </div>
      </div>
    </div>
  );
}

export default function GeneratorPage() {
  const [state, setState] = useState<GenerationState>({
    status: 'idle',
    data: null,
    error: null,
  });
  const [prompts, setPrompts] = useState<GeneratedPrompts | null>(null);
  const [packageDetails, setPackageDetails] = useState<PackageDetails | null>(null);
  const { toast } = useToast();

  const handleFormSubmit = async (data: PackageDetails) => {
    setState({ status: 'prompts-loading', data: null, error: null });
    setPackageDetails(data);
    const result = await generatePromptsAction(data);
    if (result.success && result.data) {
      setPrompts(result.data);
      setState({ status: 'prompts-success', data: null, error: null });
    } else {
      setState({ status: 'error', data: null, error: result.error || 'An unexpected error occurred.' });
      toast({
        variant: 'destructive',
        title: 'Prompt Generation Failed',
        description: result.error || 'An unknown error occurred. Please try again.',
      });
    }
  };

  const handleGenerateContent = async () => {
    if (!prompts || !packageDetails) return;
    setState({ status: 'images-loading', data: null, error: null });
    const result = await generateImagesAndCaptionsAction(packageDetails, prompts);
    if (result.success && result.data) {
      setState({ status: 'images-success', data: result.data, error: null });
    } else {
      setState({ status: 'error', data: null, error: result.error || 'An unexpected error occurred.' });
      toast({
        variant: 'destructive',
        title: 'Content Generation Failed',
        description: result.error || 'An unknown error occurred. Please try again.',
      });
    }
  };
  
  const handleReset = () => {
    setState({ status: 'idle', data: null, error: null });
    setPrompts(null);
    setPackageDetails(null);
  };
  
  const handleBackToPrompts = () => {
    setState({ status: 'prompts-success', data: null, error: null });
  }

  const renderContent = () => {
    switch (state.status) {
      case 'idle':
        return <PackageForm onFormSubmit={handleFormSubmit} isSubmitting={false} />;
      case 'prompts-loading':
        return (
            <div className='flex flex-col items-center justify-center min-h-[60vh] text-center'>
                <LoaderCircle className="h-12 w-12 animate-spin text-primary mb-4" />
                <h2 className="text-2xl font-headline font-bold mb-2">Generating AI Prompts...</h2>
                <p className="text-muted-foreground max-w-md">Our AI is thinking up creative ideas for your posters and images. This may take a moment.</p>
            </div>
        );
      case 'prompts-success':
        if (prompts) {
          return <PromptsDisplay prompts={prompts} onGenerateContent={handleGenerateContent} onBack={handleReset} isGenerating={state.status === 'images-loading'} />;
        }
        return null;
      case 'images-loading':
         return (
            <div className='flex flex-col items-center justify-center min-h-[60vh] text-center'>
                <LoaderCircle className="h-12 w-12 animate-spin text-primary mb-4" />
                <h2 className="text-2xl font-headline font-bold mb-2">Generating Your Content...</h2>
                <p className="text-muted-foreground max-w-md">Our AI is crafting your posters, captions, and hashtags. This might take a few minutes.</p>
                <div className='w-full max-w-3xl mt-8'>
                    <LoadingState />
                </div>
            </div>
        );
      case 'images-success':
        if (state.data) {
          return <ResultsDisplay results={state.data} onBack={handleReset} />;
        }
        // This case should ideally not be reached if data is always present on success
        setState({ status: 'error', data: null, error: 'Successfully generated but data is missing.' });
        return null;
      case 'error':
        return (
          <Card className="max-w-2xl mx-auto text-center">
            <CardHeader>
                <div className='mx-auto bg-destructive/10 rounded-full p-3 w-fit'>
                    <ServerCrash className="h-10 w-10 text-destructive" />
                </div>
              <CardTitle className="font-headline text-destructive">Generation Failed</CardTitle>
              <CardDescription>
                We encountered an error while trying to generate your content.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground">
                <strong>Error:</strong> {state.error}
              </p>
              <Button onClick={handleReset}>
                <Wand2 className="mr-2 h-4 w-4" />
                Try Again
              </Button>
            </CardContent>
          </Card>
        );
      default:
        return null;
    }
  };

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      {renderContent()}
    </main>
  );
}
