
'use client';

import { Button } from '@/components/ui/button';
import { Download, Check, PlusCircle, LogOut } from 'lucide-react';
import { Logo } from '@/components/icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { ResumeTemplate, Template } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase, useUser, useAuth } from '@/firebase';
import { collection } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';

interface AppHeaderProps {
  template: Template;
  onTemplateChange: (template: Template) => void;
}

const staticTemplates: { id: Template, name: string, category: string, colors: { primary: string } }[] = [
  { id: 'classic', name: 'Classic', category: 'Traditional', colors: { primary: '#2E3192' } },
  { id: 'modern', name: 'Modern', category: 'Professional', colors: { primary: '#2E3192' } },
  { id: 'minimalist', name: 'Minimalist', category: 'Simple', colors: { primary: '#374151' } },
  { id: 'bold', name: 'Bold', category: 'Strong', colors: { primary: '#111827' } },
  { id: 'elegant', name: 'Elegant', category: 'Formal', colors: { primary: '#4B5563' } },
  { id: 'corporate-blue', name: 'Corporate Blue', category: 'Corporate', colors: { primary: '#1E40AF' } },
  { id: 'deep-purple', name: 'Deep Purple', category: 'Creative', colors: { primary: '#5B21B6' } },
  { id: 'forest-green', name: 'Forest Green', category: 'Natural', colors: { primary: '#166534' } },
  { id: 'creative-pink', name: 'Creative Pink', category: 'Creative', colors: { primary: '#BE185D' } },
  { id: 'tech-slate', name: 'Tech Slate', category: 'Tech', colors: { primary: '#475569' } },
  { id: 'academic-gray', name: 'Academic Gray', category: 'Academic', colors: { primary: '#4B5563' } },
];

export function AppHeader({ template, onTemplateChange }: AppHeaderProps) {
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  const templatesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'resumeTemplates');
  }, [firestore]);

  const { data: firestoreTemplates, isLoading } = useCollection<ResumeTemplate>(templatesQuery);

  const allTemplates = [
      ...staticTemplates,
      ...(firestoreTemplates || [])
  ];

  const handlePrint = () => {
    window.print();
  };

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  const selectedTemplate = allTemplates.find((t) => t.id === template);

  return (
    <header className="sticky top-0 z-50 w-full bg-background/80 backdrop-blur-sm border-b print:hidden">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <Logo className="h-8 w-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary tracking-tight font-headline">
              ResumeForge AI
            </h1>
          </div>
          <div className="flex items-center gap-4">
             {user ? (
              <>
                <Link href="/templates/new" passHref>
                  <Button variant="outline">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Template
                  </Button>
                </Link>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-[180px] justify-start">
                      {selectedTemplate ? (
                        <>
                          <div className="w-6 h-4 rounded-sm mr-2" style={{ backgroundColor: selectedTemplate.colors?.primary || '#000' }}></div>
                          <span>{selectedTemplate.name}</span>
                        </>
                      ) : (
                        'Select Template'
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="p-2 w-80 max-h-96 overflow-y-auto">
                    <div className="grid grid-cols-2 gap-2">
                      {isLoading && <p>Loading templates...</p>}
                      {!isLoading && allTemplates.length === 0 && (
                        <p className="col-span-2 text-sm text-center text-muted-foreground p-4">No templates found. <br/><Link href="/templates/new" className="text-primary underline">Create one!</Link></p>
                      )}
                      {allTemplates.map((t) => (
                        <button
                          key={t.id}
                          className={cn(
                            'rounded-md p-2 text-left relative transition-all hover:bg-accent',
                            template === t.id && 'ring-2 ring-primary ring-offset-2'
                          )}
                          onClick={() => onTemplateChange(t.id)}
                        >
                          <div className="w-full h-12 bg-muted rounded-md mb-2 overflow-hidden">
                             { 'assetUrls' in t && t.assetUrls?.[0] ? (
                               <Image src={t.assetUrls[0]} alt={t.name} width={150} height={48} className="object-cover w-full h-full" />
                            ) : (
                              <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground/50 text-xs">No Image</div>
                            )}
                          </div>
                          <p className="text-sm font-medium">{t.name}</p>
                          <p className="text-xs text-muted-foreground">{t.category}</p>
                          {template === t.id && (
                            <div className="absolute top-3 right-3 bg-primary text-primary-foreground rounded-full h-5 w-5 flex items-center justify-center">
                              <Check className="w-3 h-3" />
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>

                <Button variant="default" onClick={handlePrint}>
                  <Download className="mr-2 h-4 w-4" />
                  Export PDF
                </Button>
                <Button variant="ghost" size="icon" onClick={handleSignOut} title="Sign Out">
                    <LogOut className="h-5 w-5" />
                </Button>
              </>
            ) : (
              !isUserLoading && (
                <>
                  <Button asChild variant="outline">
                    <Link href="/login">Sign In</Link>
                  </Button>
                  <Button asChild>
                    <Link href="/signup">Sign Up</Link>
                  </Button>
                </>
              )
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
