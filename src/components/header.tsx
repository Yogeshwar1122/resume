'use client';

import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import { Logo } from '@/components/icons';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { Template } from '@/lib/types';

interface AppHeaderProps {
    template: Template;
    onTemplateChange: (template: Template) => void;
}

export function AppHeader({ template, onTemplateChange }: AppHeaderProps) {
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
          <div className="flex items-center gap-4">
            <Select value={template} onValueChange={(value) => onTemplateChange(value as Template)}>
                <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="Template" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="classic">Classic</SelectItem>
                    <SelectItem value="modern">Modern</SelectItem>
                    <SelectItem value="minimalist">Minimalist</SelectItem>
                    <SelectItem value="bold">Bold</SelectItem>
                    <SelectItem value="elegant">Elegant</SelectItem>
                    <SelectItem value="deep-purple">Deep Purple</SelectItem>
                    <SelectItem value="forest-green">Forest Green</SelectItem>
                    <SelectItem value="corporate-blue">Corporate Blue</SelectItem>
                </SelectContent>
            </Select>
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
