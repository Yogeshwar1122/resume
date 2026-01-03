
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import { collection, serverTimestamp } from 'firebase/firestore';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth, useFirestore } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { useToast } from '@/hooks/use-toast';
import { FirebaseClientProvider } from '@/firebase/client-provider';

const templateSchema = z.object({
  name: z.string().min(3, 'Name must be at least 3 characters'),
  category: z.string().min(1, 'Category is required'),
  description: z.string().min(10, 'Description is too short'),
});

type TemplateFormData = z.infer<typeof templateSchema>;

function NewTemplatePage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useAuth();
  const { toast } = useToast();

  const form = useForm<TemplateFormData>({
    resolver: zodResolver(templateSchema),
    defaultValues: {
      name: '',
      category: 'Corporate',
      description: '',
    },
  });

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

    addDocumentNonBlocking(templatesRef, newTemplateData)
      .then((docRef) => {
        toast({
          title: 'Template Created!',
          description: `The "${values.name}" template has been saved.`,
        });
        if (docRef) {
          router.push(`/templates/${docRef.id}`); // Navigate to the new template's detail page
        }
      })
      // The .catch is handled inside addDocumentNonBlocking
  }

  if (isUserLoading) {
    return <div className="container mx-auto p-8">Loading user...</div>
  }

  if (!user) {
    // This is a simple placeholder. In a real app, you might show a login prompt.
    return (
       <div className="container mx-auto p-8">
        <h1 className="text-3xl font-bold mb-6">Create New Template</h1>
        <p className="text-destructive">You need to be signed in to create a new template.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-6">Create New Template</h1>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 max-w-2xl">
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
  );
}


export default function NewTemplate() {
    return (
        <FirebaseClientProvider>
            <NewTemplatePage />
        </FirebaseClientProvider>
    )
}
