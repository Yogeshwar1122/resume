
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth, useFirestore, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { getSuggestedTemplate } from '@/ai/flows/ai-suggested-template';

const templateSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().min(10, 'Description is too short'),
});

type TemplateFormData = z.infer<typeof templateSchema>;

function NewTemplatePage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  const [aiPrompt, setAiPrompt] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  const form = useForm<TemplateFormData>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: '',
      category: 'Corporate',
      description: '',
    },
  });

  async function handleAiGeneration() {
    if (!aiPrompt) {
      toast({
        variant: 'destructive',
        title: 'Prompt is empty',
        description: 'Please enter a prompt to generate details.',
      });
      return;
    }
    setIsAiLoading(true);
    try {
        const result = await getSuggestedTemplate({ prompt: aiPrompt });
        form.setValue('name', result.name, { shouldValidate: true });
        form.setValue('category', result.category, { shouldValidate: true });
        form.setValue('description', result.description, { shouldValidate: true });
        toast({
            title: 'AI Details Generated!',
            description: 'The form has been filled with the suggested details.',
        });
    } catch (e: any) {
        toast({
            variant: 'destructive',
            title: 'AI Generation Failed',
            description: e.message || 'Could not generate template details.',
        });
    } finally {
        setIsAiLoading(false);
    }
  }


  async function onSubmit(values: TemplateFormData) {
    if (!firestore || !user) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'You must be signed in to create a template.',
      });
      return;
    }

    const templatesRef = collection(firestore, 'resumeTemplates');
    
    // Create a default multi-page structure
    const newTemplateData = {
      ...values,
      creatorId: user.uid,
      colors: { primary: '#0047AB', secondary: '#ffffff' },
      fonts: ['Roboto', 'Open Sans'],
      pages: [
        {
          pageId: 'page1',
          title: 'Page 1',
          order: 1,
          layout: 'single-column',
          sections: ['personalInfo', 'education'], // List of section IDs
        },
        {
          pageId: 'page2',
          title: 'Page 2',
          order: 2,
          layout: 'single-column',
          sections: ['experience', 'skills'], // List of section IDs
        },
      ],
      sections: [ // Master list of section objects
        {
          sectionId: 'personalInfo',
          pageId: 'page1',
          title: 'Personal Information',
          fields: ['Full Name', 'Email', 'Phone', 'Address'],
          style: { fontSize: 16, fontFamily: 'Roboto', color: '#000000' },
          layout: 'single-column',
          visibility: true,
        },
        {
          sectionId: 'education',
          pageId: 'page1',
          title: 'Education',
          fields: ['Degree', 'University', 'Year', 'Grade'],
          style: { fontSize: 14, fontFamily: 'Roboto', color: '#333333' },
          layout: 'single-column',
          visibility: true,
        },
        {
          sectionId: 'experience',
          pageId: 'page2',
          title: 'Work Experience',
          fields: ["Company", "Position", "Duration", "Description"],
          style: { fontSize: 14, fontFamily: 'Roboto', color: '#333333' },
          layout: 'single-column',
          visibility: true,
        },
        {
          sectionId: 'skills',
          pageId: 'page2',
          title: 'Skills',
          fields: ["Skill Name", "Level"],
          style: { fontSize: 14, fontFamily: 'Open Sans', color: '#333333' },
          layout: 'grid',
          visibility: true,
        },
      ],
      assetUrls: [],
      downloadableFileUrl: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const docRef = await addDoc(templatesRef, newTemplateData);
      toast({
        title: 'Template Created!',
        description: `The "${values.name}" template has been saved.`,
      });
      router.push(`/templates/${docRef.id}`); // Navigate to the new template's detail page
    } catch (e: any) {
        toast({
            variant: "destructive",
            title: "Error creating template",
            description: e.message
        })
    }
  }

  if (isUserLoading) {
    return <div className="container mx-auto p-8">Loading user...</div>
  }

  if (!user) {
    // This is a simple placeholder. In a real app, you might show a login prompt.
     router.push('/login');
    return (
       <div className="container mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">Create New Template</h1>
        <p>Redirecting to login...</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Create New Template</h1>
        <p className="text-muted-foreground mb-6">Start by describing your template or fill out the details manually.</p>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            
            <div className="space-y-4 mb-8 bg-card border rounded-lg p-6">
                <h2 className="text-lg font-semibold">AI Assistant</h2>
                <div className="space-y-2">
                    <Label htmlFor="ai-prompt">Template Idea</Label>
                    <div className="flex gap-2">
                        <Input 
                            id="ai-prompt"
                            placeholder="e.g., 'A minimalist template for a graphic designer'" 
                            value={aiPrompt}
                            onChange={(e) => setAiPrompt(e.target.value)}
                        />
                        <Button type="button" onClick={handleAiGeneration} disabled={isAiLoading}>
                            {isAiLoading ? <Loader2 className="animate-spin mr-2" /> : <Sparkles className="mr-2 h-4 w-4" />}
                            Generate
                        </Button>
                    </div>
                    <FormDescription>Describe the template you want to create and the AI will fill in the details below.</FormDescription>
                </div>
            </div>

            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Template Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Professional Blue" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Corporate, Tech, Creative" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea placeholder="A clean and professional layout with blue accents..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting ? 'Saving...' : 'Save Template'}
            </Button>
          </form>
        </Form>
      </div>
    </div>
  );
}


export default function NewTemplate() {
    return (
        <FirebaseClientProvider>
            <NewTemplatePage />
        </FirebaseClientProvider>
    )
}
