
'use client';

import Image from 'next/image';
import type { GeneratedContent } from '@/lib/definitions';
import { Button } from './ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { Download, Copy, ClipboardCheck, ArrowLeft, FileArchive, VenetianMask, Sheet } from 'lucide-react';
import { useState } from 'react';
import JSZip from 'jszip';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

type ResultsDisplayProps = {
  results: GeneratedContent[];
  onBack: () => void;
};

type CopiedStates = { [key: string]: boolean };

function CampaignResult({ result, campaignIndex }: { result: GeneratedContent, campaignIndex: number }) {
  const { toast } = useToast();
  const [copiedStates, setCopiedStates] = useState<CopiedStates>({});

  const postersWithText = result.posterUrls || [];
  const photorealisticImages = result.photorealisticImageUrls || [];

  const handleCopyToClipboard = (text: string, type: string, id: string) => {
    navigator.clipboard.writeText(text).then(() => {
      toast({
        title: 'Copied to clipboard!',
        description: `${type} have been copied.`,
      });
      setCopiedStates((prev) => ({ ...prev, [id]: true }));
      setTimeout(() => setCopiedStates((prev) => ({ ...prev, [id]: false })), 2000);
    }).catch(err => {
      console.error('Failed to copy: ', err);
      toast({
        variant: 'destructive',
        title: 'Copy failed',
        description: 'Could not copy text to clipboard.',
      });
    });
  };

  const handleMoveToSheet = (caption: string, hashtags: string[]) => {
    const sheetData = `Image URL (Placeholder)\tCaption\tHashtags\n\t${caption}\t${hashtags.join(' ')}`;
    handleCopyToClipboard(sheetData, 'Sheet Data', `sheet-${caption}`);
    console.log("Placeholder: Upload image to drive and get URL. Data copied to clipboard.");
     toast({
        title: 'Moved to Sheet (Partial)',
        description: "Caption and hashtags copied. Drive upload not implemented.",
      });
  }

  const handleDownloadImage = async (imageUrl: string, filename: string) => {
    try {
      let blob;
      if (imageUrl.startsWith('data:')) {
        const res = await fetch(imageUrl);
        blob = await res.blob();
      } else {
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
        description: "Could not download the image.",
      });
    }
  };
  
  const getFileName = (baseName: string, index: number) => {
      const country = result.country.replace(/[^a-zA-Z0-9]/g, '_');
      return `${country}_${baseName}_${index + 1}.png`;
  }

  return (
    <Tabs defaultValue="all-images">
      <TabsList className='mb-4'>
        <TabsTrigger value="all-images">All Images</TabsTrigger>
        <TabsTrigger value="hashtags">Hashtags</TabsTrigger>
      </TabsList>
      
      <TabsContent value="all-images">
        <Tabs defaultValue="posters">
            <TabsList className='mb-4'>
                <TabsTrigger value="posters">Posters</TabsTrigger>
                <TabsTrigger value="photorealistic">Photorealistic</TabsTrigger>
            </TabsList>
            <TabsContent value="posters">
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {postersWithText.map((url, index) => (
                        <Card key={`poster-${campaignIndex}-${index}`} className="flex flex-col">
                            <CardHeader>
                                <CardTitle className='font-headline'>Poster {index + 1}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 flex-grow">
                                <div className="aspect-[4/5] relative w-full rounded-md overflow-hidden bg-muted">
                                    <Image src={url} alt={`Generated Poster ${index + 1}`} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
                                </div>
                                <div>
                                    <h4 className="font-semibold mb-2">Caption</h4>
                                    <p className="text-sm text-muted-foreground">{result.captions[index] || 'No caption generated.'}</p>
                                </div>
                            </CardContent>
                            <CardFooter className="flex-col items-start gap-4">
                                <div className="flex gap-2">
                                    <Button size="sm" onClick={() => handleDownloadImage(url, getFileName('Poster', index))}>
                                        <Download className="mr-2 h-4 w-4" /> Download
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => handleMoveToSheet(result.captions[index], [...result.instagramHashtags, ...result.facebookHashtags])}>
                                        <Sheet className="mr-2 h-4 w-4" /> Move to Sheet
                                    </Button>
                                </div>
                                 <div className="flex gap-2">
                                     <Button size="sm" variant="secondary" onClick={() => handleCopyToClipboard(result.captions[index], 'Caption', `caption-${campaignIndex}-${index}`)}>
                                        {copiedStates[`caption-${campaignIndex}-${index}`] ? <ClipboardCheck className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />}
                                        Copy Caption
                                    </Button>
                                 </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </TabsContent>
            <TabsContent value="photorealistic">
                 <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {photorealisticImages.map((url, index) => (
                        <Card key={`photo-${campaignIndex}-${index}`} className="flex flex-col">
                           <CardHeader>
                                <CardTitle className='font-headline'>Image {index + 1}</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 flex-grow">
                                <div className="aspect-[4/5] relative w-full rounded-md overflow-hidden bg-muted">
                                    <Image src={url} alt={`Generated Photorealistic Image ${index + 1}`} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw" />
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button size="sm" onClick={() => handleDownloadImage(url, getFileName('Image', index))}>
                                    <Download className="mr-2 h-4 w-4" /> Download
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </TabsContent>
        </Tabs>
      </TabsContent>

      <TabsContent value="hashtags">
        <Card>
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
                             <Button variant="outline" size="sm" onClick={() => handleCopyToClipboard(result.instagramHashtags.join(' '), 'Instagram Hashtags', `insta-all-${campaignIndex}`)}>
                                Copy Insta Hashtags
                            </Button>
                            <Button variant="outline" size="sm" onClick={() => handleCopyToClipboard(result.facebookHashtags.join(' '), 'Facebook Hashtags', `fb-all-${campaignIndex}`)}>
                                Copy Facebook Hashtags
                            </Button>
                        </div>
                    </div>
                    <TabsContent value="instagram">
                        <div className="p-4 border rounded-lg bg-background">
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {result.instagramHashtags.join(' ')}
                            </p>
                        </div>
                    </TabsContent>
                    <TabsContent value="facebook">
                        <div className="p-4 border rounded-lg bg-background">
                            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                                {result.facebookHashtags.join(' ')}
                            </p>
                        </div>
                    </TabsContent>
                </Tabs>
            </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  )
}

export function ResultsDisplay({ results, onBack }: ResultsDisplayProps) {
  const { toast } = useToast();

  const downloadAllImagesForCampaign = async (result: GeneratedContent) => {
    const zip = new JSZip();
    const campaignTitle = result.campaignTitle.replace(/[^a-zA-Z0-9]/g, '');

    const imagePromises: Promise<void>[] = [];

    // Add posters to zip
    result.posterUrls?.forEach((url, index) => {
      const filename = `${result.country.replace(/[^a-zA-Z0-9]/g, '_')}_Poster_${index + 1}.png`;
      const promise = fetch(url).then(res => res.blob()).then(blob => {
        zip.file(filename, blob);
      });
      imagePromises.push(promise);
    });

    // Add photorealistic images to zip
    result.photorealisticImageUrls?.forEach((url, index) => {
      const filename = `${result.country.replace(/[^a-zA-Z0-9]/g, '_')}_Image_${index + 1}.png`;
      const promise = fetch(url).then(res => res.blob()).then(blob => {
        zip.file(filename, blob);
      });
      imagePromises.push(promise);
    });

    try {
      await Promise.all(imagePromises);
      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const zipUrl = window.URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = zipUrl;
      a.download = `${campaignTitle}_campaign.zip`;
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

  const handleCopyAllCaptions = (result: GeneratedContent) => {
    const numPosters = result.posterUrls.length;
    const captionsToCopy = result.captions.slice(0, numPosters);

    const captionsText = captionsToCopy
      .map((caption, index) => `Poster ${index + 1}\t${caption}`)
      .join('\n');

    navigator.clipboard.writeText(captionsText).then(() => {
      toast({
        title: 'Captions Copied!',
        description: 'All poster captions have been copied to your clipboard.',
      });
    }).catch(err => {
      console.error('Failed to copy captions: ', err);
      toast({
        variant: 'destructive',
        title: 'Copy Failed',
        description: 'Could not copy captions to the clipboard.',
      });
    });
  };


  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <Button variant="outline" onClick={onBack}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Create Another
        </Button>
      </div>
      
      <Accordion type="single" collapsible className="w-full" defaultValue='item-0'>
        {results.map((result, index) => (
          <AccordionItem value={`item-${index}`} key={index}>
            <AccordionTrigger>
                <div className='flex items-center gap-4'>
                    <VenetianMask className='h-6 w-6' />
                    <div className='text-left'>
                        <h3 className='text-lg font-semibold font-headline'>{result.campaignTitle}</h3>
                        <p className='text-sm text-muted-foreground'>{result.destinations.join(', ')}</p>
                    </div>
                </div>
            </AccordionTrigger>
            <AccordionContent className='p-2'>
              <div className='flex justify-end gap-2 mb-4'>
                 <Button onClick={() => downloadAllImagesForCampaign(result)}>
                    <FileArchive className="mr-2 h-4 w-4" />
                    Download All Images
                </Button>
                <Button variant="outline" onClick={() => handleCopyAllCaptions(result)}>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy All Captions
                </Button>
              </div>
              <CampaignResult result={result} campaignIndex={index} />
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
