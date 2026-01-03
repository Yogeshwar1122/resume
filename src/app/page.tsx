
"use client";

import { useState, useEffect } from 'react';
import { AppHeader } from '@/components/header';
import { ResumeEditor } from '@/components/resume-editor';
import { ResumePreview } from '@/components/resume-preview';
import { initialResumeData } from '@/lib/initial-data';
import type { ResumeData, Template } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { FirebaseClientProvider } from '@/firebase';

export default function Home() {
  const [resumeData, setResumeData] = useState<ResumeData>(initialResumeData);
  const [isClient, setIsClient] = useState(false);
  const [template, setTemplate] = useState<Template>('corporate-blue');

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="min-h-screen bg-background">
         <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                <div className="flex items-center gap-2">
                    <Skeleton className="h-8 w-8 rounded-md" />
                    <Skeleton className="h-6 w-48" />
                </div>
                <div className="flex items-center gap-4">
                  <Skeleton className="h-10 w-24" />
                  <Skeleton className="h-10 w-28 rounded-md" />
                </div>
                </div>
            </div>
         </header>
        <main className="grid md:grid-cols-2 gap-8 h-[calc(100vh-4.5rem)] p-8">
            <div>
              <Skeleton className="h-8 w-1/3 mb-6" />
              <div className="space-y-4">
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-48 w-full" />
                <Skeleton className="h-32 w-full" />
              </div>
            </div>
            <div className="bg-muted/50 p-8 rounded-lg flex items-center justify-center">
                <div style={{ width: '595pt', height: '842pt' }} className="bg-white shadow-lg flex items-center justify-center">
                    <Skeleton className="h-full w-full" />
                </div>
            </div>
        </main>
      </div>
    );
  }

  return (
    <FirebaseClientProvider>
      <div className="min-h-screen bg-background text-foreground flex flex-col">
        <AppHeader template={template} onTemplateChange={setTemplate} />
        <div className="grid md:grid-cols-2 flex-1 overflow-hidden">
          <aside className="overflow-y-auto p-8 print:hidden">
            <div className="mx-auto max-w-4xl">
              <h2 className="text-3xl font-bold mb-6 text-primary font-headline">Edit Resume</h2>
              <ResumeEditor value={resumeData} onChange={setResumeData} />
            </div>
          </aside>
          <main className="bg-muted/50 overflow-y-auto p-8 print:!bg-white print:p-0 print:overflow-visible flex justify-center">
              <ResumePreview data={resumeData} template={template} />
          </main>
        </div>
      </div>
    </FirebaseClientProvider>
  );
}

    