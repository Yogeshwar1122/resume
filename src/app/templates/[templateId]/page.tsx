
'use client';

import { useParams, useRouter } from 'next/navigation';
import { doc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';

import { useDoc, useFirestore, useMemoFirebase, useAuth } from '@/firebase';
import type { ResumeTemplate, Page, Section } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { PlusCircle, Trash2, Edit, Save } from 'lucide-react';

const sectionSchema = z.object({
  sectionId: z.string(),
  pageId: z.string(),
  title: z.string().min(1, 'Title is required'),
  fields: z.array(z.string()).min(1, 'At least one field is required'),
  style: z.object({
    fontSize: z.number().optional(),
    fontFamily: z.string().optional(),
    color: z.string().optional(),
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
    const { user } = useAuth();
    const { toast } = useToast();
    const [isEditMode, setIsEditMode] = useState(false);

    const templateRef = useMemoFirebase(() => {
        if (!firestore || !templateId) return null;
        return doc(firestore, 'resumeTemplates', templateId as string);
    }, [firestore, templateId]);

    const { data: template, isLoading, error } = useDoc<ResumeTemplate>(templateRef);

    const form = useForm<z.infer<typeof templateSchema>>({
        resolver: zodResolver(templateSchema),
    });
    
    const { fields: sectionFields, append: appendSection, remove: removeSection, update: updateSection } = useFieldArray({
        control: form.control,
        name: "sections",
    });

    useState(() => {
      if (template) {
        form.reset(template);
      }
    }, [template, form.reset]);


    if (isLoading) {
        return <div className="container mx-auto p-8">Loading template details...</div>;
    }

    if (error) {
        return <div className="container mx-auto p-8 text-destructive">Error: {error.message}</div>;
    }

    if (!template) {
        return <div className="container mx-auto p-8">Template not found.</div>;
    }

    const isOwner = user && template.creatorId === user.uid;

    const getSectionById = (sectionId: string): Section | undefined => {
        return template.sections.find(s => s.sectionId === sectionId);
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
        if (!templateRef) return;
        const newSectionId = `section_${Date.now()}`;
        const newSection: Section = {
            sectionId: newSectionId,
            pageId: page.pageId,
            title: "New Section",
            fields: ["Field 1", "Field 2"],
            style: { fontFamily: "Roboto", fontSize: 12 },
            layout: 'single-column'
        };

        updateDoc(templateRef, {
            sections: arrayUnion(newSection),
            [`pages.${template.pages.findIndex(p => p.pageId === page.pageId)}.sections`]: arrayUnion(newSectionId)
        }).then(() => {
            toast({ title: "Section Added" });
        }).catch(e => {
            toast({ variant: "destructive", title: "Error", description: e.message });
        })
    };

    const handleRemoveSection = async (page: Page, sectionId: string) => {
        if (!templateRef) return;

        const sectionToRemove = template.sections.find(s => s.sectionId === sectionId);
        if (!sectionToRemove) return;
        
        try {
             await updateDoc(templateRef, {
                sections: arrayRemove(sectionToRemove),
                [`pages.${template.pages.findIndex(p => p.pageId === page.pageId)}.sections`]: arrayRemove(sectionId)
            });
            toast({ title: "Section Removed" });
        } catch(e: any) {
            toast({ variant: "destructive", title: "Error", description: e.message });
        }
    };


    return (
        <div className="container mx-auto p-8">
             <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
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
                                    <Button type="button" variant="outline" onClick={() => setIsEditMode(false)}>Cancel</Button>
                                    <Button type="submit" disabled={form.formState.isSubmitting}>
                                        <Save className="mr-2 h-4 w-4" /> Save
                                    </Button>
                                </>
                                )}
                            </div>
                        )}
                    </header>

                    <div className="space-y-8">
                        <h2 className="text-2xl font-semibold border-b pb-2">Pages &amp; Sections</h2>
                        {template.pages.sort((a, b) => a.order - b.order).map((page: Page) => (
                            <Card key={page.pageId}>
                                <CardHeader>
                                    <CardTitle>{page.title}</CardTitle>
                                    <CardDescription>Layout: {page.layout}</CardDescription>
                                </CardHeader>
                                <CardContent className="grid gap-4 md:grid-cols-2">
                                    {page.sections.map(sectionId => {
                                        const section = getSectionById(sectionId);
                                        if (!section) return null;

                                        return (
                                            <Card key={section.sectionId} className="bg-muted/30 relative">
                                                <CardHeader>
                                                    <CardTitle className="text-lg">{section.title}</CardTitle>
                                                    <CardDescription>ID: {section.sectionId}</CardDescription>
                                                </CardHeader>
                                                <CardContent>
                                                    <p className="text-sm font-medium mb-2">Fields:</p>
                                                    <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                                                        {section.fields.map(field => <li key={field}>{field}</li>)}
                                                    </ul>
                                                </CardContent>
                                                {isEditMode && isOwner && (
                                                    <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive" onClick={() => handleRemoveSection(page, section.sectionId)}>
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
