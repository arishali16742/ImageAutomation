import { Wand2 } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <Wand2 className="h-8 w-8 text-primary" />
      <h1 className="text-xl font-bold text-foreground font-headline">AdPostGenius</h1>
    </div>
  );
}
