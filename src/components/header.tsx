
'use client';

import { Button } from '@/components/ui/button';
import { Download, Check, PlusCircle, LogOut } from 'lucide-react';
import { Logo } from '@/components/icons';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import type { ResumeTemplate } from '@/lib/types';
import { useCollection, useFirestore, useMemoFirebase, useUser, useAuth } from '@/firebase';
import { collection } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';

interface AppHeaderProps {
  template: string;
  onTemplateChange: (templateId: string) => void;
}

export function AppHeader({ template, onTemplateChange }: AppHeaderProps) {
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();

  const templatesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'resumeTemplates');
  }, [firestore]);

  const { data: templates, isLoading } = useCollection<ResumeTemplate>(templatesQuery);

  const handlePrint = () => {
    window.print();
  };

  const handleSignOut = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  const selectedTemplate = templates?.find((t) => t.id === template);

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
                  <PopoverContent className="p-2">
                    <div className="grid grid-cols-2 gap-2">
                      {isLoading && <p>Loading templates...</p>}
                      {!isLoading && templates?.length === 0 && (
                        <p className="col-span-2 text-sm text-center text-muted-foreground p-4">No templates found. <br/><Link href="/templates/new" className="text-primary underline">Create one!</Link></p>
                      )}
                      {templates?.map((t) => (
                        <button
                          key={t.id}
                          className={cn(
                            'rounded-md p-2 text-left relative transition-all hover:bg-accent',
                            template === t.id && 'ring-2 ring-primary ring-offset-2'
                          )}
                          onClick={() => onTemplateChange(t.id)}
                        >
                          <div className="w-full h-12 bg-muted rounded-md mb-2 overflow-hidden">
                            {t.assetUrls?.[0] ? (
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
