
'use client';

import { useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { storyPackageDetailsSchema, type StoryPackageDetails, type GeneratedStoryPrompts, type StoryGenerationState, GeneratedStoryContent } from '@/lib/definitions';
import { generateStoryPromptsAction, generateStoryImagesAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { LoaderCircle, Wand2, Sparkles, ArrowLeft, ServerCrash, FileArchive, Download, ChevronDown, Upload, AtSign } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import Image from 'next/image';
import JSZip from 'jszip';

const fieldMapping = [
  'country', 'package_title', 'destinations', 'price_with_flights',
  'price_without_flights', 'attractions', 'activities', 'day_1_title',
  'day_1_activities', 'day_2_title', 'day_2_activities', 'day_3_title',
  'day_3_activities', 'day_4_title', 'day_4_activities', 'day_5_title',
  'day_5_activities', 'day_6_title', 'day_6_activities', 'day_7_title',
  'day_7_activities'
] as const;

function StoryForm({ onFormSubmit, isSubmitting }: { onFormSubmit: (data: StoryPackageDetails) => Promise<void>; isSubmitting: boolean }) {
  const [bulkText, setBulkText] = useState('');
  const { toast } = useToast();

  const form = useForm<StoryPackageDetails>({
    resolver: zodResolver(storyPackageDetailsSchema),
    defaultValues: {
      country: "",
      package_title: "",
      destinations: "",
      price_with_flights: "",
      price_without_flights: "",
      attractions: "",
      activities: "",
      day_1_title: "",
      day_1_activities: "",
      day_2_title: "",
      day_2_activities: "",
      day_3_title: "",
      day_3_activities: "",
      day_4_title: "",
      day_4_activities: "",
      day_5_title: "",
      day_5_activities: "",
      day_6_title: "",
      day_6_activities: "",
      day_7_title: "",
      day_7_activities: "",
      duration: '7',
    },
  });

  const handleFetchAndFill = () => {
    const values = bulkText.split('|').map(v => v.trim());
    if (values.length !== fieldMapping.length) {
      toast({
        variant: 'destructive',
        title: 'Parsing Error',
        description: `Expected ${fieldMapping.length} fields but found ${values.length}. Please check your input string.`,
      });
      return;
    }
    fieldMapping.forEach((fieldName, index) => {
      form.setValue(fieldName, values[index]);
    });
     toast({
        title: 'Form Populated',
        description: 'The itinerary details have been filled into the form below.',
      });
  };

  const dayFields = [...Array(7)].map((_, i) => ({
    titleName: `day_${i + 1}_title` as const,
    activitiesName: `day_${i + 1}_activities` as const,
  }));
  
  const selectedDuration = parseInt(form.watch('duration'), 10);

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader>
        <CardTitle className="font-headline">Create a New Story</CardTitle>
        <CardDescription>
          Fill in the itinerary details to generate a visual story for your social media.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-8">
            
            <div className="space-y-2">
                <FormLabel>Bulk Itinerary Input</FormLabel>
                <Textarea
                    placeholder="Paste your pipe-separated itinerary here..."
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    rows={5}
                />
                <Button type="button" onClick={handleFetchAndFill}><ChevronDown className="mr-2" /> Fetch & Fill Form</Button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <FormField name="country" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Country</FormLabel><FormControl><Input placeholder="e.g., Italy" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField name="package_title" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Package Title</FormLabel><FormControl><Input placeholder="e.g., Positano Explorer" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
            </div>

             <div className="grid md:grid-cols-2 gap-6">
                <FormField name="price_with_flights" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>Price with Flights (INR)</FormLabel><FormControl><Input placeholder="e.g., 187000" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField name="price_without_flights" control={form.control} render={({ field }) => (
                    <FormItem><FormLabel>Price without Flights (INR)</FormLabel><FormControl><Input placeholder="e.g., 118000" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
            </div>

            <FormField name="destinations" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Destinations (semicolon-separated)</FormLabel><FormControl><Textarea placeholder="e.g., Ravello;Amalfi;Positano" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
             <FormField name="attractions" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Attractions (semicolon-separated)</FormLabel><FormControl><Textarea placeholder="e.g., Villa Rufolo;Amalfi Coast" {...field} /></FormControl><FormMessage /></FormItem>
            )} />
             <FormField name="activities" control={form.control} render={({ field }) => (
                <FormItem><FormLabel>Activities (semicolon-separated)</FormLabel><FormControl><Textarea placeholder="e.g., Visit Villa Rufolo;Explore Amalfi Coast" {...field} /></FormControl><FormMessage /></FormItem>
            )} />

            <FormField name="duration" control={form.control} render={({ field }) => (
              <FormItem className="space-y-3"><FormLabel>Select Story Duration</FormLabel>
                <FormControl>
                  <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl><RadioGroupItem value="3" /></FormControl><FormLabel className="font-normal">3 Days (Generates 5 Images)</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl><RadioGroupItem value="5" /></FormControl><FormLabel className="font-normal">5 Days (Generates 7 Images)</FormLabel>
                    </FormItem>
                    <FormItem className="flex items-center space-x-3 space-y-0">
                      <FormControl><RadioGroupItem value="7" /></FormControl><FormLabel className="font-normal">7 Days (Generates 9 Images)</FormLabel>
                    </FormItem>
                  </RadioGroup>
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="space-y-6">
                <h3 className="text-lg font-medium font-headline">Daily Itinerary</h3>
                {dayFields.map((day, index) => (
                    <div key={index} className={`space-y-4 p-4 border rounded-lg ${index < selectedDuration ? 'block' : 'hidden'}`}>
                        <FormField
                            name={day.titleName}
                            control={form.control}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Day {index + 1} Title</FormLabel>
                                    <FormControl><Input {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            name={day.activitiesName}
                            control={form.control}
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Day {index + 1} Activities (semicolon-separated)</FormLabel>
                                    <FormControl><Textarea {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </div>
                ))}
            </div>
            
            <Button type="submit" disabled={isSubmitting} size="lg">
              {isSubmitting ? <><LoaderCircle className="animate-spin" /> Generating...</> : <><Wand2 /> Generate Prompts</>}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

function StoryPromptsDisplay({ prompts, onGenerate, onBack, isGenerating, country }: { prompts: string[]; onGenerate: () => void; onBack: () => void; isGenerating: boolean, country: string }) {
    return (
        <div className="space-y-8">
            <div className="flex flex-wrap gap-4 items-center justify-between">
                <Button variant="outline" onClick={onBack} disabled={isGenerating}><ArrowLeft className="mr-2 h-4 w-4" /> Back to Form</Button>
                <Button onClick={onGenerate} disabled={isGenerating} size="lg">
                    {isGenerating ? <><LoaderCircle className="animate-spin mr-2" /> Generating Story...</> : <><Sparkles className="mr-2" /> Generate Story</>}
                </Button>
            </div>
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline">Generated Story Prompts for {country}</CardTitle>
                    <CardDescription>Review the prompts for your story. When ready, click "Generate Story".</CardDescription>
                </CardHeader>
                <CardContent>
                    <ScrollArea className="h-96 w-full rounded-md border p-4">
                        <div className="space-y-4">
                            {prompts.map((prompt, index) => (
                                <div key={index} className="p-3 bg-muted/50 rounded-lg">
                                    <p className="text-sm text-foreground font-mono whitespace-pre-wrap">{prompt}</p>
                                </div>
                            ))}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
    );
}

function StoryResultsDisplay({ results, onBack }: { results: GeneratedStoryContent; onBack: () => void; }) {
  const { toast } = useToast();

  const handleDownloadZip = async () => {
    const zip = new JSZip();
    const countryName = results.country.replace(/[^a-zA-Z0-9]/g, '');

    const imagePromises = results.imageUrls.map((url, index) =>
      fetch(url)
        .then((res) => res.blob())
        .then((blob) => {
          zip.file(`${countryName}-story-image-${index + 1}.png`, blob);
        })
    );

    try {
      await Promise.all(imagePromises);
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipUrl = window.URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `${countryName}-story.zip`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(zipUrl);
      a.remove();
    } catch (error) {
       console.error("Zip creation failed", error);
       toast({
         variant: "destructive",
         title: "Download failed",
         description: "Could not create the zip file.",
       });
    }
  };


  return (
    <div className="space-y-8">
       <div className="flex flex-wrap gap-4 items-center justify-between">
          <Button variant="outline" onClick={onBack}><ArrowLeft className="mr-2 h-4 w-4" /> Create Another</Button>
          <Button onClick={handleDownloadZip}><FileArchive className="mr-2 h-4 w-4" /> Download Story as ZIP</Button>
       </div>
        <Card>
            <CardHeader>
                <CardTitle className="font-headline">Generated Story for {results.country}</CardTitle>
                <CardDescription>Here is your generated visual story. You can download individual images or the whole story as a zip.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {results.imageUrls.map((url, index) => (
                        <Card key={index} className="flex flex-col">
                             <CardContent className="p-4 space-y-4 flex-grow">
                                <div className="aspect-[9/16] relative w-full rounded-md overflow-hidden bg-muted">
                                    <Image src={url} alt={`Generated story image ${index + 1}`} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
                                </div>
                            </CardContent>
                            <CardFooter className="flex-col items-start gap-2">
                                <Button size="sm" onClick={() => window.open(url, '_blank')} className="w-full">
                                    <Download className="mr-2 h-4 w-4" /> Download
                                </Button>
                                <div className="flex w-full gap-2">
                                    <Button variant="secondary" size="sm" className="w-full">
                                        <Upload className="mr-2 h-4 w-4" /> Logo
                                    </Button>
                                    <Button variant="secondary" size="sm" className="w-full">
                                        <AtSign className="mr-2 h-4 w-4" /> Insta ID
                                    </Button>
                                </div>
                                <Button variant="default" size="sm" className="w-full bg-green-600 hover:bg-green-700">
                                    Publish
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </CardContent>
        </Card>
    </div>
  )
}


export default function StoryPage() {
  const [state, setState] = useState<StoryGenerationState>({ status: 'idle', prompts: null, data: null, error: null });
  const [packageDetails, setPackageDetails] = useState<StoryPackageDetails | null>(null);
  const { toast } = useToast();

  const handleFormSubmit = async (data: StoryPackageDetails) => {
    setState({ status: 'prompts-loading', prompts: null, data: null, error: null });
    setPackageDetails(data);
    const result = await generateStoryPromptsAction(data);
    if (result.success && result.data) {
      setState({ status: 'prompts-success', prompts: result.data, data: null, error: null });
    } else {
      setState({ status: 'error', prompts: null, data: null, error: result.error || 'An unexpected error occurred.' });
      toast({ variant: 'destructive', title: 'Prompt Generation Failed', description: result.error });
    }
  };

  const handleGenerateImages = async () => {
    if (!state.prompts || !packageDetails) return;
    setState(s => ({ ...s, status: 'images-loading' }));
    const result = await generateStoryImagesAction(state.prompts.prompts, packageDetails.country);
    if (result.success && result.data) {
      setState(s => ({ ...s, status: 'images-success', data: result.data }));
    } else {
      setState({ status: 'error', prompts: null, data: null, error: result.error || 'An unexpected error occurred.' });
      toast({ variant: 'destructive', title: 'Image Generation Failed', description: result.error });
    }
  };

  const handleReset = () => {
    setState({ status: 'idle', prompts: null, data: null, error: null });
    setPackageDetails(null);
  };

  const renderContent = () => {
    switch (state.status) {
      case 'idle':
        return <StoryForm onFormSubmit={handleFormSubmit} isSubmitting={state.status === 'prompts-loading'} />;
      case 'prompts-loading':
        return <div className='flex flex-col items-center justify-center min-h-[60vh] text-center'>
            <LoaderCircle className="h-12 w-12 animate-spin text-primary mb-4" />
            <h2 className="text-2xl font-headline font-bold mb-2">Generating Story Prompts...</h2>
            <p className="text-muted-foreground max-w-md">Our AI is crafting a narrative for your itinerary. This should just take a moment.</p>
        </div>;
      case 'prompts-success':
        return <StoryPromptsDisplay 
            prompts={state.prompts!.prompts} 
            onGenerate={handleGenerateImages}
            onBack={handleReset} 
            isGenerating={state.status === 'images-loading'}
            country={packageDetails?.country || ''}
        />;
      case 'images-loading':
        return <div className='flex flex-col items-center justify-center min-h-[60vh] text-center'>
            <LoaderCircle className="h-12 w-12 animate-spin text-primary mb-4" />
            <h2 className="text-2xl font-headline font-bold mb-2">Generating Your Story Images...</h2>
            <p className="text-muted-foreground max-w-md">The AI is now creating the visual assets for your story. This can take a few minutes.</p>
        </div>;
      case 'images-success':
        if (state.data) {
          return <StoryResultsDisplay results={state.data} onBack={handleReset} />;
        }
        return null; // Should not happen
      case 'error':
        return <Card className="max-w-2xl mx-auto text-center">
            <CardHeader>
                <div className='mx-auto bg-destructive/10 rounded-full p-3 w-fit'><ServerCrash className="h-10 w-10 text-destructive" /></div>
              <CardTitle className="font-headline text-destructive">Generation Failed</CardTitle>
              <CardDescription>We ran into an issue generating your story.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground"><strong>Error:</strong> {state.error}</p>
              <Button onClick={handleReset}><Wand2 className="mr-2 h-4 w-4" /> Try Again</Button>
            </CardContent>
          </Card>;
      default:
        return null;
    }
  };

  return <main className="p-4 sm:p-6 lg:p-8">{renderContent()}</main>;
}
