import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Download, Eye } from "lucide-react";

const historyData = [
    { id: 1, campaign: "Summer in Italy", date: "2024-07-18", items: 6, status: "Success" },
    { id: 2, campaign: "Japan Cherry Blossom", date: "2024-07-17", items: 6, status: "Success" },
    { id: 3, campaign: "Peru Adventure", date: "2024-07-16", items: 0, status: "Failed" },
    { id: 4, campaign: "Maldives Luxury Escape", date: "2024-07-15", items: 6, status: "Success" },
    { id: 5, campaign: "Thailand Street Food Tour", date: "2024-07-14", items: 6, status: "Success" },
];

export default function HistoryPage() {
  return (
    <main className="p-4 sm:p-6 lg:p-8">
       <div className="mb-8">
        <h1 className="text-3xl font-bold font-headline">Generation History</h1>
        <p className="text-muted-foreground">A log of all your past content generation tasks.</p>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Past Campaigns</CardTitle>
            <CardDescription>Review and download assets from previous campaigns.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Campaign</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-center">Items</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {historyData.map((item) => (
                        <TableRow key={item.id}>
                            <TableCell className="font-medium">{item.campaign}</TableCell>
                            <TableCell>{item.date}</TableCell>
                            <TableCell className="text-center">{item.items}</TableCell>
                            <TableCell className="text-center">
                                <Badge variant={item.status === 'Success' ? 'default' : 'destructive'} className={`${item.status === 'Success' ? 'bg-green-600' : ''}`}>
                                    {item.status}
                                </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                                <div className="flex gap-2 justify-end">
                                    <Button size="sm" variant="outline" disabled={item.status === 'Failed'}>
                                        <Eye className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" disabled={item.status === 'Failed'}>
                                        <Download className="h-4 w-4" />
                                    </Button>
                                </div>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </main>
  );
}
