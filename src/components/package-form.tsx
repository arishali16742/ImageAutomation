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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Wand2, LoaderCircle } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';

type PackageFormProps = {
    onFormSubmit: (data: PackageDetails) => Promise<void>;
    isSubmitting: boolean;
};

export function PackageForm({ onFormSubmit, isSubmitting }: PackageFormProps) {
  const form = useForm<PackageDetails>({
    resolver: zodResolver(packageDetailsSchema),
    defaultValues: {
      country: '',
      destinations: '',
      attractions: '',
      price: '',
      activities: '',
      highlights: '',
      posterGenerationMethod: undefined,
      googleCloudAccessToken: '',
      googleCloudProjectId: '',
      geminiApiKey: '',
    },
  });

  const generationMethod = form.watch('posterGenerationMethod');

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
            <div className="grid md:grid-cols-2 gap-6">
                <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., Japan" {...field} />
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
                    <FormLabel>Price</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., $2,999" {...field} />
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

            <FormField
              control={form.control}
              name="posterGenerationMethod"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Poster Generation Method</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                    >
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="Method 1" />
                        </FormControl>
                        <FormLabel className="font-normal">Method 1 (Imagen API - Placeholder)</FormLabel>
                      </FormItem>
                      <FormItem className="flex items-center space-x-3 space-y-0">
                        <FormControl>
                          <RadioGroupItem value="Method 2" />
                        </FormControl>
                        <FormLabel className="font-normal">Method 2 (Gemini Image Generation)</FormLabel>
                      </FormItem>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {generationMethod === 'Method 1' && (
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
            )}

            {generationMethod === 'Method 2' && (
              <div className="space-y-4 p-4 border rounded-lg bg-muted/30">
                <FormField
                  control={form.control}
                  name="geminiApiKey"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gemini API Key</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="your-gemini-api-key" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <Button type="submit" disabled={isSubmitting} className="w-full md:w-auto" size="lg">
              {isSubmitting ? (
                <>
                  <LoaderCircle className="animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Wand2 />
                  Generate Content
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
