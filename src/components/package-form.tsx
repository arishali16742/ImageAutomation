
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import type { PackageDetails } from '@/lib/definitions';
import { packageDetailsSchema } from '@/lib/definitions';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Wand2, LoaderCircle, ChevronDown } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Checkbox } from './ui/checkbox';
import { Separator } from './ui/separator';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';

type PackageFormProps = {
    onFormSubmit: (data: PackageDetails) => Promise<void>;
    isSubmitting: boolean;
};

export function PackageForm({ onFormSubmit, isSubmitting }: PackageFormProps) {
  const [bulkText, setBulkText] = useState('');
  const { toast } = useToast();

  const form = useForm<PackageDetails>({
    resolver: zodResolver(packageDetailsSchema),
    defaultValues: {
      title: '',
      country: '',
      destinations: '',
      attractions: '',
      price: '',
      original_price: '',
      discount: '',
      duration: '',
      activities: '',
      highlights: '',
      posterCount: "9",
      generatePosters: true,
      generatePhotorealistic: true,
      useAdvancedProvider: false,
      googleCloudAccessToken: '',
      googleCloudProjectId: '',
      geminiApiKey: '',
    },
  });
  
  const handleFetchAndFill = () => {
    const values = bulkText.split('|').map(v => v.trim());
    const fieldMapping = ['title', 'country', 'price', 'original_price', 'discount', 'duration', 'destinations', 'attractions', 'activities', 'highlights'];

    if (values.length !== fieldMapping.length) {
      toast({
        variant: 'destructive',
        title: 'Parsing Error',
        description: `Expected ${fieldMapping.length} fields but found ${values.length}. Please check your input string.`,
      });
      return;
    }

    form.setValue('title', values[0]);
    form.setValue('country', values[1]);
    form.setValue('price', values[2]);
    form.setValue('original_price', values[3]);
    
    const discountValue = parseFloat(values[4]);
    if (!isNaN(discountValue)) {
        form.setValue('discount', `${Math.round(discountValue * 100)}%`);
    } else {
        form.setValue('discount', values[4]);
    }
    
    form.setValue('duration', values[5]);
    form.setValue('destinations', values[6].split(';').join('\n'));
    form.setValue('attractions', values[7].split(';').join('\n'));
    form.setValue('activities', values[8].split(';').join('\n'));
    form.setValue('highlights', values[9].split(';').join('\n'));

     toast({
        title: 'Form Populated',
        description: 'The package details have been filled into the form below.',
      });
  };

  const useAdvanced = form.watch('useAdvancedProvider');

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader>
        <CardTitle className="font-headline">Create a New Campaign</CardTitle>
        <CardDescription>
          Enter your travel package details and let AI generate your social media content.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onFormSubmit)} className="space-y-8">

            <div className="space-y-2">
                <FormLabel>Bulk Package Input</FormLabel>
                <Textarea
                    placeholder="Paste your pipe-separated package details here..."
                    value={bulkText}
                    onChange={(e) => setBulkText(e.target.value)}
                    rows={5}
                />
                <Button type="button" onClick={handleFetchAndFill}><ChevronDown className="mr-2" /> Fetch &amp; Fill Form</Button>
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                  <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                      <Input placeholder="e.g., Positano Explorer: Cultural Escape" {...field} />
                  </FormControl>
                  <FormMessage />
                  </FormItem>
              )}
            />

            <div className="grid md:grid-cols-2 gap-6">
                <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Italy" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Duration</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., 7 Days / 6 Nights" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            <div className="grid md:grid-cols-3 gap-6">
                 <FormField
                control={form.control}
                name="original_price"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Original Price (INR)</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., 216920" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Discounted Price (INR)</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., 187000" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="discount"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Discount</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., 15%" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            
            <FormField
              control={form.control}
              name="destinations"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destinations</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Tokyo&#10;Kyoto&#10;Osaka" {...field} />
                  </FormControl>
                  <FormDescription>List each destination on a new line.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="attractions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Attractions</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Fushimi Inari Shrine&#10;Arashiyama Bamboo Grove&#10;Dotonbori" {...field} />
                  </FormControl>
                  <FormDescription>List each attraction on a new line. This will be used for photorealistic image generation.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="activities"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Activities</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Temple visits&#10;Sushi making class&#10;Bullet train ride" {...field} />
                  </FormControl>
                  <FormDescription>List each activity on a new line.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="highlights"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Special Highlights (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., Stay in a traditional Ryokan&#10;Cherry blossom viewing" {...field} />
                  </FormControl>
                   <FormDescription>List any unique selling points on new lines.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Separator />

            <div className="space-y-4">
                 <FormLabel>Content to Generate</FormLabel>
                 <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                    control={form.control}
                    name="generatePosters"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 flex-1">
                        <FormControl>
                            <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                            <FormLabel>Posters with Text</FormLabel>
                            <FormDescription>
                                AI-generated posters with titles and CTAs.
                            </FormDescription>
                        </div>
                        </FormItem>
                    )}
                    />
                     <FormField
                        control={form.control}
                        name="posterCount"
                        render={({ field }) => (
                            <FormItem className="flex-1 rounded-md border p-4">
                                <FormLabel>Number of Posters</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value} disabled={!form.watch('generatePosters')}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select number of posters" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                    <SelectItem value="3">3 Posters</SelectItem>
                                    <SelectItem value="6">6 Posters</SelectItem>
                                    <SelectItem value="9">9 Posters</SelectItem>
                                    </SelectContent>
                                </Select>
                                <FormDescription>Choose how many posters to create.</FormDescription>
                                <FormMessage />
                            </FormItem>
                        )}
                        />

                 </div>
                 <div className="flex flex-col sm:flex-row gap-4">
                    <FormField
                    control={form.control}
                    name="generatePhotorealistic"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 flex-1">
                        <FormControl>
                            <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            />
                        </FormControl>
                        <div className="space-y-1 leading-none">
                            <FormLabel>Photorealistic Images</FormLabel>
                            <FormDescription>
                            Generate 6 text-free images of attractions.
                            </FormDescription>
                        </div>
                        </FormItem>
                    )}
                    />
                </div>
                 <FormMessage>{form.formState.errors.root?.message}</FormMessage>
            </div>

            <Separator />
            
            <div className="space-y-4">
                <FormField
                    control={form.control}
                    name="useAdvancedProvider"
                    render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                                <FormLabel className="text-base">Use Advanced Provider</FormLabel>
                                <FormDescription>
                                Use a Google Cloud Project ID and Access Token instead of a Gemini API Key.
                                </FormDescription>
                            </div>
                            <FormControl>
                                <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                />
                            </FormControl>
                        </FormItem>
                    )}
                />

                {useAdvanced ? (
                <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                    <FormField
                    control={form.control}
                    name="googleCloudProjectId"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Google Cloud Project ID</FormLabel>
                        <FormControl>
                            <Input placeholder="your-gcp-project-id" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                    <FormField
                    control={form.control}
                    name="googleCloudAccessToken"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Google Cloud Access Token</FormLabel>
                        <FormControl>
                            <Input type="password" placeholder="your-access-token" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                ) : (
                <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                    <FormField
                    control={form.control}
                    name="geminiApiKey"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Gemini API Key (Optional)</FormLabel>
                        <FormControl>
                            <Input type="password" placeholder="your-gemini-api-key" {...field} />
                        </FormControl>
                        <FormDescription>Leave blank to use the key from your .env file.</FormDescription>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>
                )}
            </div>


            <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto" size="lg">
              {isSubmitting ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 />
                  Generate Prompts
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
