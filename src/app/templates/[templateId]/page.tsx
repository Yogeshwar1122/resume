
'use client';

import { useParams } from 'next/navigation';
import { doc } from 'firebase/firestore';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import type { ResumeTemplate, Page, Section } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FirebaseClientProvider } from '@/firebase/client-provider';

function TemplateDetailPage() {
    const { templateId } = useParams();
    const firestore = useFirestore();

    const templateRef = useMemoFirebase(() => {
        if (!firestore || !templateId) return null;
        return doc(firestore, 'resumeTemplates', templateId as string);
    }, [firestore, templateId]);

    const { data: template, isLoading, error } = useDoc<ResumeTemplate>(templateRef);

    if (isLoading) {
        return <div className="container mx-auto p-8">Loading template details...</div>;
    }

    if (error) {
        return <div className="container mx-auto p-8 text-destructive">Error: {error.message}</div>;
    }

    if (!template) {
        return <div className="container mx-auto p-8">Template not found.</div>;
    }

    const getSectionById = (sectionId: string): Section | undefined => {
        return template.sections.find(s => s.sectionId === sectionId);
    }

    return (
        <div className="container mx-auto p-8">
            <header className="mb-8">
                <h1 className="text-4xl font-bold mb-2">{template.name}</h1>
                <p className="text-lg text-muted-foreground">{template.description}</p>
                <div className="mt-2 flex items-center gap-4">
                    <Badge variant="secondary">{template.category}</Badge>
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">Primary Color:</span>
                        <div className="w-6 h-6 rounded-full border" style={{ backgroundColor: template.colors.primary }}></div>
                    </div>
                </div>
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
                                    <Card key={section.sectionId} className="bg-muted/30">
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
                                    </Card>
                                )
                            })}
                        </CardContent>
                    </Card>
                ))}
            </div>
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
