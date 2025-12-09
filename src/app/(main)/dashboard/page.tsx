import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Download, Eye } from "lucide-react";

export default function DashboardPage() {
  const recentCampaigns = PlaceHolderImages.slice(0, 4);

  return (
    <main className="p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
        <p className="text-muted-foreground">An overview of your recent activity.</p>
      </div>

      <section>
        <h2 className="text-2xl font-semibold font-headline mb-4">Recent Campaigns</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {recentCampaigns.map((campaign) => (
            <Card key={campaign.id}>
              <CardHeader className="p-0">
                <div className="aspect-[4/5] relative">
                  <Image
                    src={campaign.imageUrl}
                    alt={campaign.description}
                    fill
                    className="object-cover rounded-t-lg"
                    data-ai-hint={campaign.imageHint}
                  />
                </div>
              </CardHeader>
              <CardContent className="p-4">
                 <p className="text-sm font-medium">{campaign.description}</p>
                 <p className="text-xs text-muted-foreground">Generated 2 days ago</p>
              </CardContent>
              <CardFooter className="p-4 flex gap-2">
                <Button size="sm" variant="outline">
                    <Eye className="mr-2 h-4 w-4" /> View
                </Button>
                <Button size="sm">
                    <Download className="mr-2 h-4 w-4" /> Download
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}
