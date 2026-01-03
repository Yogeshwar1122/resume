
'use client';

import { useParams, useRouter } from 'next/navigation';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';

import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import type { ResumeTemplate, Page, Section } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { PlusCircle, Trash2, Edit, Save, Loader2 } from 'lucide-react';

const sectionSchema = z.object({
  sectionId: z.string(),
  pageId: z.string(),
  title: z.string().min(1, 'Title is required'),
  fields: z.array(z.string()).min(1, 'At least one field is required'),
  style: z.object({
    fontSize: z.number().optional(),
    fontFamily: z.string().optional(),
    color: z.string().optional(),
    bold: z.boolean().optional(),
    italic: z.boolean().optional()
  }),
  layout: z.string(),
  visibility: z.boolean().optional(),
});

const pageSchema = z.object({
    pageId: z.string(),
    title: z.string(),
    order: z.number(),
    layout: z.string(),
    sections: z.array(z.string()),
});

const templateSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().min(10, 'Description is too short'),
  pages: z.array(pageSchema),
  sections: z.array(sectionSchema),
});


function TemplateDetailPage() {
    const { templateId } = useParams();
    const router = useRouter();
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const { toast } = useToast();
    const [isEditMode, setIsEditMode] = useState(false);

    const templateRef = useMemoFirebase(() => {
        if (!firestore || !templateId) return null;
        return doc(firestore, 'resumeTemplates', templateId as string);
    }, [firestore, templateId]);

    const { data: template, isLoading, error } = useDoc<ResumeTemplate>(templateRef);

    const form = useForm<z.infer<typeof templateSchema>>({
        resolver: zodResolver(templateSchema),
        // `values` will be set in the useEffect below to sync with fetched data
    });
    
    // This effect synchronizes the form state with the fetched template data
    useEffect(() => {
      if (template) {
        form.reset(template);
      }
    }, [template, form.reset]);


    if (isLoading || isUserLoading) {
        return <div className="container mx-auto p-8 flex justify-center items-center h-64"><Loader2 className="animate-spin h-8 w-8 text-primary" /> <span className="ml-4">Loading template...</span></div>;
    }

    if (error) {
        return <div className="container mx-auto p-8 text-destructive">Error: {error.message}</div>;
    }

    if (!template) {
        return <div className="container mx-auto p-8">Template not found.</div>;
    }

    const isOwner = user && template.creatorId === user.uid;

    const getSectionIndexBySectionId = (sectionId: string): number => {
        // use form.getValues() to get the current array of sections from the form state
        return form.getValues('sections').findIndex(s => s.sectionId === sectionId);
    }
    
    async function onSubmit(values: z.infer<typeof templateSchema>) {
        if (!templateRef) return;
        try {
            await updateDoc(templateRef, {
                ...values
            });
            toast({ title: "Success", description: "Template updated successfully." });
            setIsEditMode(false);
        } catch (e: any) {
            toast({ variant: "destructive", title: "Error", description: e.message });
        }
    }
    
    const handleAddNewSection = (page: Page) => {
        if (!templateRef || !template) return;
        const newSectionId = `section_${Date.now()}`;
        const newSection: Section = {
            sectionId: newSectionId,
            pageId: page.pageId,
            title: "New Section",
            fields: ["Field 1", "Field 2"],
            style: { fontFamily: "Roboto", fontSize: 12 },
            layout: 'single-column',
            visibility: true
        };

        const pageIndex = template.pages.findIndex(p => p.pageId === page.pageId);
        if (pageIndex === -1) return;

        const updatedPages = [...template.pages];
        updatedPages[pageIndex] = {
            ...updatedPages[pageIndex],
            sections: [...updatedPages[pageIndex].sections, newSectionId]
        };
        
        updateDoc(templateRef, {
            sections: arrayUnion(newSection),
            pages: updatedPages
        }).then(() => {
            toast({ title: "Section Added" });
        }).catch(e => {
            toast({ variant: "destructive", title: "Error", description: e.message });
        })
    };

    const handleRemoveSection = async (page: Page, sectionId: string) => {
        if (!templateRef || !template) return;
    
        const sectionToRemove = template.sections.find(s => s.sectionId === sectionId);
        if (!sectionToRemove) return;
    
        const pageIndex = template.pages.findIndex(p => p.pageId === page.pageId);
        if (pageIndex === -1) return;
    
        const updatedPages = [...template.pages];
        updatedPages[pageIndex] = {
            ...updatedPages[pageIndex],
            sections: updatedPages[pageIndex].sections.filter(id => id !== sectionId)
        };
        
        try {
            // First, update the pages array to remove the reference
            await updateDoc(templateRef, {
                pages: updatedPages
            });
    
            // Then, remove the section object from the master sections list
            await updateDoc(templateRef, {
                sections: arrayRemove(sectionToRemove)
            });
    
            toast({ title: "Section Removed" });
        } catch(e: any) {
            toast({ variant: "destructive", title: "Error", description: e.message });
        }
    };

    const handleAddPage = async () => {
        if (!templateRef || !template || template.pages.length >= 4) return;
        const newPageNumber = template.pages.length + 1;
        const newPage: Page = {
            pageId: `page_${Date.now()}`,
            title: `Page ${newPageNumber}`,
            order: newPageNumber,
            layout: 'single-column',
            sections: [],
        };

        try {
            await updateDoc(templateRef, {
                pages: arrayUnion(newPage)
            });
            toast({ title: "Page Added" });
        } catch (e: any) {
            toast({ variant: "destructive", title: "Error adding page", description: e.message });
        }
    };

    const handleRemovePage = async (pageToRemove: Page) => {
        if (!templateRef || !template || template.pages.length <= 1) return;

        // Find all sections that belong to the page being removed
        const sectionsToRemove = template.sections.filter(s => s.pageId === pageToRemove.pageId);

        try {
            // Use a transaction or batch write if this gets more complex,
            // but for now sequential updates are fine.

            // 1. Remove the sections from the master `sections` array
            if (sectionsToRemove.length > 0) {
                 await updateDoc(templateRef, {
                    sections: arrayRemove(...sectionsToRemove)
                });
            }

            // 2. Remove the page from the `pages` array
            await updateDoc(templateRef, {
                pages: arrayRemove(pageToRemove)
            });

            toast({ title: "Page Removed" });
        } catch (e: any) {
            toast({ variant: "destructive", title: "Error removing page", description: e.message });
        }
    };


    return (
        <div className="container mx-auto p-8">
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                    <header className="mb-8 flex justify-between items-start">
                        <div>
                            {isEditMode ? (
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Template Name</FormLabel>
                                            <FormControl>
                                                <Input {...field} className="text-4xl font-bold h-auto p-0 border-0 shadow-none focus-visible:ring-0" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            ) : (
                                <h1 className="text-4xl font-bold mb-2">{template.name}</h1>
                            )}

                            {isEditMode ? (
                               <FormField
                                    control={form.control}
                                    name="description"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Description</FormLabel>
                                            <FormControl>
                                                <Textarea {...field} className="text-lg text-muted-foreground border-0 p-0 shadow-none focus-visible:ring-0" />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            ) : (
                                <p className="text-lg text-muted-foreground">{template.description}</p>
                            )}

                            <div className="mt-2 flex items-center gap-4">
                               {isEditMode ? (
                                     <FormField
                                        control={form.control}
                                        name="category"
                                        render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Category</FormLabel>
                                                <FormControl>
                                                    <Input {...field} />
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )}
                                    />
                               ) : (
                                <Badge variant="secondary">{template.category}</Badge>
                               )}
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium">Primary Color:</span>
                                    <div className="w-6 h-6 rounded-full border" style={{ backgroundColor: template.colors.primary }}></div>
                                </div>
                            </div>
                        </div>
                         {isOwner && (
                            <div className="flex gap-2">
                                {!isEditMode ? (
                                <Button type="button" onClick={() => { form.reset(template); setIsEditMode(true); }}>
                                    <Edit className="mr-2 h-4 w-4" /> Edit
                                </Button>
                                ) : (
                                <>
                                    <Button type="button" variant="outline" onClick={() => { setIsEditMode(false); form.reset(template);}}>Cancel</Button>
                                    <Button type="submit" disabled={form.formState.isSubmitting}>
                                        {form.formState.isSubmitting ? <Loader2 className="animate-spin mr-2" /> : <Save className="mr-2 h-4 w-4" />}
                                        Save
                                    </Button>
                                </>
                                )}
                            </div>
                        )}
                    </header>

                    <div className="space-y-8">
                        <div className="flex justify-between items-center border-b pb-2">
                            <h2 className="text-2xl font-semibold">Pages &amp; Sections</h2>
                            {isEditMode && isOwner && (
                                <Button type="button" variant="outline" onClick={handleAddPage} disabled={template.pages.length >= 4}>
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add Page
                                </Button>
                            )}
                        </div>

                        {form.getValues('pages').sort((a, b) => a.order - b.order).map((page: Page) => (
                            <Card key={page.pageId}>
                                <CardHeader className="flex flex-row items-center justify-between">
                                    <div>
                                        <CardTitle>{page.title}</CardTitle>
                                        <CardDescription>Layout: {page.layout}</CardDescription>
                                    </div>
                                     {isEditMode && isOwner && (
                                        <Button 
                                            type="button" 
                                            variant="destructive"
                                            onClick={() => handleRemovePage(page)}
                                            disabled={template.pages.length <= 1}
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" /> Remove Page
                                        </Button>
                                    )}
                                </CardHeader>
                                <CardContent className="grid gap-4 md:grid-cols-2">
                                    {page.sections.map(sectionId => {
                                        const sectionIndex = getSectionIndexBySectionId(sectionId);
                                        if (sectionIndex === -1) return null;

                                        const section = form.getValues('sections')[sectionIndex];
                                        if (!section) return null;

                                        return (
                                            <Card key={section.sectionId} className="bg-muted/30 relative p-4">
                                                {isEditMode ? (
                                                    <div className="space-y-4">
                                                        <FormField
                                                            control={form.control}
                                                            name={`sections.${sectionIndex}.title`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Section Title</FormLabel>
                                                                    <FormControl>
                                                                        <Input {...field} />
                                                                    </FormControl>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                        <FormField
                                                            control={form.control}
                                                            name={`sections.${sectionIndex}.fields`}
                                                            render={({ field }) => (
                                                                <FormItem>
                                                                    <FormLabel>Fields</FormLabel>
                                                                    <FormControl>
                                                                        <Textarea 
                                                                            value={Array.isArray(field.value) ? field.value.join('\n') : ''}
                                                                            onChange={(e) => field.onChange(e.target.value.split('\n'))}
                                                                            placeholder="One field per line"
                                                                        />
                                                                    </FormControl>
                                                                    <FormDescription>
                                                                        Enter one field name per line.
                                                                    </FormDescription>
                                                                    <FormMessage />
                                                                </FormItem>
                                                            )}
                                                        />
                                                    </div>
                                                ) : (
                                                    <>
                                                        <CardHeader className="p-0 mb-2">
                                                            <CardTitle className="text-lg">{section.title}</CardTitle>
                                                            <CardDescription>ID: {section.sectionId}</CardDescription>
                                                        </CardHeader>
                                                        <CardContent className="p-0">
                                                            <p className="text-sm font-medium mb-2">Fields:</p>
                                                            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                                                                {section.fields?.map(field => <li key={field}>{field}</li>)}
                                                            </ul>
                                                        </CardContent>
                                                    </>
                                                )}
                                                {isEditMode && isOwner && (
                                                    <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive" onClick={() => handleRemoveSection(page, sectionId)}>
                                                        <Trash2 className="w-4 h-4"/>
                                                    </Button>
                                                )}
                                            </Card>
                                        )
                                    })}
                                    {isEditMode && isOwner && (
                                         <Button type="button" variant="outline" className="h-full" onClick={() => handleAddNewSection(page)}>
                                            <PlusCircle className="mr-2 h-4 w-4" /> Add Section
                                        </Button>
                                    )}
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                </form>
            </Form>
        </div>
    );
}

export default function TemplateDetail() {
    return (
        <FirebaseClientProvider>
            <TemplateDetailPage />
        </FirebaseClientProvider>
    );
}
