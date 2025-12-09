'use client';

import Image from 'next/image';
import type { GeneratedContent, CombinedResult } from '@/lib/definitions';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Download, Copy, ClipboardCheck, ArrowLeft, FileArchive } from 'lucide-react';
import { useState } from 'react';

type ResultsDisplayProps = {
  data: GeneratedContent;
  onBack: () => void;
};

export function ResultsDisplay({ data, onBack }: ResultsDisplayProps) {
  const { toast } = useToast();
  const [copiedStates, setCopiedStates] = useState<{[key: string]: boolean}>({});

  const postersWithText = data.posterUrls.slice(0, 9);
  const photorealisticImages = data.posterUrls.slice(9);

  const combinedResults: CombinedResult[] = postersWithText.map((url, index) => ({
    posterUrl: url,
    caption: data.captions[index] || 'No caption generated for this image.',
    title: `Poster ${index + 1}`
  }));

  photorealisticImages.forEach((url, index) => {
    combinedResults.push({
        posterUrl: url,
        caption: 'Photorealistic image, no caption.',
        title: `Image ${index + 1}`
    })
  });


  const copyToClipboard = (text: string, type: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: 'Copied to clipboard!',
        description: `${type} have been copied.`,
      });
      setCopiedStates(prev => ({...prev, [id]: true}));
      setTimeout(() => setCopiedStates(prev => ({...prev, [id]: false})), 2000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
      toast({
        variant: 'destructive',
        title: 'Copy failed',
        description: 'Could not copy text to clipboard.',
      });
    });
  };
  
  const downloadImage = async (imageUrl: string, filename: string) => {
    try {
      // For data URIs, we can create a blob directly.
      // For external URLs, we need to fetch first.
      let blob;
      if (imageUrl.startsWith('data:')) {
        const res = await fetch(imageUrl);
        blob = await res.blob();
      } else {
        // Use a proxy to fetch external images if CORS is an issue.
        // This basic fetch works if the server allows cross-origin requests.
        const response = await fetch(imageUrl);
        if (!response.ok) throw new Error('Network response was not ok.');
        blob = await response.blob();
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      a.remove();

    } catch (error) {
        console.error("Download failed", error);
        toast({
            variant: "destructive",
            title: "Download failed",
            description: "Could not download the image. The browser may have blocked it for security reasons (CORS).",
        });
    }
  };

  const downloadAllImages = () => {
    data.posterUrls.forEach((url, index) => {
        const type = index < 9 ? 'poster' : 'image';
        const num = index < 9 ? index + 1 : index - 8;
        downloadImage(url, `${type}-${num}.png`);
    });
    toast({
      title: "Downloading All Images",
      description: "Your downloads have started.",
    });
  };
  
  const copyAllCaptions = () => {
    const allCaptions = data.captions.map((caption, i) => `Caption ${i+1}:\n${caption}`).join('\n\n');
    copyToClipboard(allCaptions, 'All captions', 'all-captions');
  };
  
  const copyAllHashtags = (type: 'instagram' | 'facebook') => {
    const hashtags = type === 'instagram' ? data.instagramHashtags : data.facebookHashtags;
    const allHashtags = hashtags.join(' ');
    copyToClipboard(allHashtags, `All ${type} hashtags`, `all-${type}-hashtags`);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Create Another
        </Button>
        <div className="flex flex-wrap gap-2">
            <Button onClick={downloadAllImages}>
                <FileArchive className="mr-2 h-4 w-4" />
                Download All Images
            </Button>
            <Button variant="secondary" onClick={copyAllCaptions}>
                <Copy className="mr-2 h-4 w-4" />
                Copy All Captions
            </Button>
        </div>
      </div>
      
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {combinedResults.map((result, index) => (
          <Card key={index} className="flex flex-col">
            <CardHeader>
               <CardTitle className="font-headline">{result.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 flex-grow">
              <div className="aspect-[4/5] relative w-full rounded-md overflow-hidden bg-muted">
                <Image
                  src={result.posterUrl}
                  alt={`Generated Content ${index + 1}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
              <div>
                <h4 className="font-semibold mb-2">Caption</h4>
                <p className="text-sm text-muted-foreground">{result.caption}</p>
              </div>
            </CardContent>
            <CardFooter className="flex-col items-start gap-4">
               <div className="flex gap-2">
                <Button size="sm" onClick={() => downloadImage(result.posterUrl, `${result.title.replace(' ', '-')}.png`)}>
                    <Download className="mr-2 h-4 w-4" /> Download
                </Button>
                <Button size="sm" variant="secondary" onClick={() => copyToClipboard(result.caption, 'Caption', `caption-${index}`)} disabled={result.caption.includes('No caption')}>
                   {copiedStates[`caption-${index}`] ? <ClipboardCheck className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                    Copy
                </Button>
               </div>
            </CardFooter>
          </Card>
        ))}

        <Card className="md:col-span-2 lg:col-span-3">
             <CardHeader>
               <CardTitle className="font-headline">Generated Hashtags</CardTitle>
            </CardHeader>
            <CardContent>
                 <Tabs defaultValue="instagram">
                    <div className="flex justify-between items-center mb-4">
                        <TabsList>
                            <TabsTrigger value="instagram">Instagram</TabsTrigger>
                            <TabsTrigger value="facebook">Facebook</TabsTrigger>
                        </TabsList>
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => copyAllHashtags('instagram')}>
                                Copy Insta Hashtags
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => copyAllHashtags('facebook')}>
                                Copy Facebook Hashtags
                            </Button>
                        </div>
                    </div>
                    <TabsContent value="instagram">
                        <div className="p-4 border rounded-lg bg-background">
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {data.instagramHashtags.join(' ')}
                            </p>
                        </div>
                    </TabsContent>
                    <TabsContent value="facebook">
                        <div className="p-4 border rounded-lg bg-background">
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {data.facebookHashtags.join(' ')}
                            </p>
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
