'use client';

import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { Logo } from '@/components/icons';

export function AppHeader() {
  const handlePrint = () => {
    window.print();
  };

  return (
    <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b print:hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Logo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary tracking-tight font-headline">
              ResumeForge AI
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="default" onClick={handlePrint}>
              <Download className="mr-2 h-4 w-4" />
              Export PDF
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
