
"use client";

import { useEffect, useState, useTransition } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { resumeSchema, type ResumeData } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { PlusCircle, Sparkles, Trash2, Loader2 } from 'lucide-react';
import { getSuggestedContent } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';

interface ResumeEditorProps {
  value: ResumeData;
  onChange: (data: ResumeData) => void;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

export function ResumeEditor({ value, onChange }: ResumeEditorProps) {
  const { toast } = useToast();
  const [aiLoading, setAiLoading] = useState<string | null>(null);

  const form = useForm<ResumeData>({
    resolver: zodResolver(resumeSchema),
    defaultValues: value,
  });

  const { fields: experienceFields, append: appendExperience, remove: removeExperience } = useFieldArray({
    control: form.control,
    name: 'experience',
    keyName: 'key',
  });

  const { fields: educationFields, append: appendEducation, remove: removeEducation } = useFieldArray({
    control: form.control,
    name: 'education',
    keyName: 'key',
  });

  const { fields: projectFields, append: appendProject, remove: removeProject } = useFieldArray({
    control: form.control,
    name: 'projects',
    keyName: 'key',
  });
  
  useEffect(() => {
    const subscription = form.watch((value) => {
      const parsed = resumeSchema.safeParse(value);
      if (parsed.success) {
        onChange(parsed.data as ResumeData);
      }
    });
    return () => subscription.unsubscribe();
  }, [form, onChange]);


  const handleAiSuggestion = (sectionType: string, context: string, fieldName: any) => {
    const aiKey = `${sectionType}-${fieldName}`;
    setAiLoading(aiKey);
    
    getSuggestedContent({
      sectionType: sectionType,
      userInfo: context,
    }).then(result => {
       if (result.error) {
        toast({
          variant: 'destructive',
          title: 'AI Suggestion Failed',
          description: result.error,
        });
      } else if (result.suggestedContent) {
        form.setValue(fieldName, result.suggestedContent, { shouldValidate: true, shouldDirty: true });
        toast({
          title: 'AI Suggestion Applied',
          description: 'The content has been updated.',
        });
      }
    }).finally(() => {
        setAiLoading(null);
    });
  };
  
  const allFormData = form.watch();

  return (
    <Form {...form}>
      <form className="space-y-8">
        <Accordion type="multiple" defaultValue={['personal-info', 'experience', 'skills']} className="w-full">
          <AccordionItem value="personal-info">
            <AccordionTrigger className="text-xl font-bold font-headline">Personal Information</AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4">
              <FormField name="personalInfo.name" control={form.control} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input placeholder="e.g. Jane Doe" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
              )} />
              <FormField name="personalInfo.jobTitle" control={form.control} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job Title / Role</FormLabel>
                    <FormControl><Input placeholder="e.g. Senior Product Manager" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
              )} />
              <FormField name="personalInfo.email" control={form.control} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl><Input placeholder="e.g. jane.doe@email.com" {...field} type="email" /></FormControl>
                    <FormMessage />
                  </FormItem>
              )} />
              <FormField name="personalInfo.phone" control={form.control} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl><Input placeholder="e.g. (123) 456-7890" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
              )} />
              <FormField name="personalInfo.address" control={form.control} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl><Input placeholder="e.g. 123 Main St, Anytown, USA" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
              )} />
              <FormField name="personalInfo.summary" control={form.control} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Summary / Objective</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Textarea {...field} rows={5} className="pr-12"/>
                         <Button type="button" size="icon" variant="ghost" className="absolute top-2 right-2 h-8 w-8 text-primary hover:bg-accent" disabled={aiLoading === 'summary-personalInfo.summary'} onClick={() => handleAiSuggestion('professional summary', `Current summary: ${field.value}`, 'personalInfo.summary')}>
                          {aiLoading === 'summary-personalInfo.summary' ? <Loader2 className="animate-spin" /> : <Sparkles />}
                          <span className="sr-only">Generate with AI</span>
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
              )} />
            </AccordionContent>
          </AccordionItem>
          
          <AccordionItem value="experience">
            <AccordionTrigger className="text-xl font-bold font-headline">Work Experience</AccordionTrigger>
            <AccordionContent className="space-y-6 pt-4">
                {experienceFields.map((field, index) => (
                    <div key={field.key} className="p-4 border rounded-lg relative space-y-4 bg-card">
                        <FormField name={`experience.${index}.jobTitle`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Job Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField name={`experience.${index}.company`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Company</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField name={`experience.${index}.startDate`} control={form.control} render={({ field }) => (
                              <FormItem><FormLabel>Start Date</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                          )} />
                          <FormField name={`experience.${index}.endDate`} control={form.control} render={({ field }) => (
                              <FormItem><FormLabel>End Date</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                          )} />
                        </div>
                        <FormField name={`experience.${index}.description`} control={form.control} render={({ field }) => (
                            <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <Textarea {...field} rows={5} placeholder="Describe your responsibilities and achievements..." className="pr-12" />
                                     <Button type="button" size="icon" variant="ghost" className="absolute top-2 right-2 h-8 w-8 text-primary hover:bg-accent" disabled={aiLoading === `experience-experience.${index}.description`} onClick={() => handleAiSuggestion('experience description bullet points', `Job title: ${form.getValues(`experience.${index}.jobTitle`)}, Company: ${form.getValues(`experience.${index}.company`)}`, `experience.${index}.description`)}>
                                      {aiLoading === `experience-experience.${index}.description` ? <Loader2 className="animate-spin" /> : <Sparkles />}
                                      <span className="sr-only">Generate with AI</span>
                                    </Button>
                                  </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive hover:bg-destructive/10" onClick={() => removeExperience(index)}>
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Remove Experience</span>
                        </Button>
                    </div>
                ))}
                 <Button type="button" variant="outline" onClick={() => appendExperience({ id: generateId(), jobTitle: '', company: '', startDate: '', endDate: '', description: '' })}>
                    <PlusCircle className="mr-2 h-4 w-4"/> Add Experience
                </Button>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="education">
            <AccordionTrigger className="text-xl font-bold font-headline">Education</AccordionTrigger>
            <AccordionContent className="space-y-6 pt-4">
                {educationFields.map((field, index) => (
                    <div key={field.key} className="p-4 border rounded-lg relative space-y-4 bg-card">
                        <FormField name={`education.${index}.institution`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Institution</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField name={`education.${index}.degree`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Degree / Certificate</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField name={`education.${index}.graduationDate`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Graduation Date</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive hover:bg-destructive/10" onClick={() => removeEducation(index)}>
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Remove Education</span>
                        </Button>
                    </div>
                ))}
                 <Button type="button" variant="outline" onClick={() => appendEducation({ id: generateId(), institution: '', degree: '', graduationDate: '' })}>
                    <PlusCircle className="mr-2 h-4 w-4"/> Add Education
                </Button>
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="projects">
            <AccordionTrigger className="text-xl font-bold font-headline">Projects</AccordionTrigger>
            <AccordionContent className="space-y-6 pt-4">
                {projectFields.map((field, index) => (
                    <div key={field.key} className="p-4 border rounded-lg relative space-y-4 bg-card">
                        <FormField name={`projects.${index}.name`} control={form.control} render={({ field }) => (
                            <FormItem><FormLabel>Project Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField name={`projects.${index}.description`} control={form.control} render={({ field }) => (
                            <FormItem>
                                <FormLabel>Description</FormLabel>
                                <FormControl>
                                  <div className="relative">
                                    <Textarea {...field} rows={4} placeholder="Describe your project..." className="pr-12" />
                                    <Button type="button" size="icon" variant="ghost" className="absolute top-2 right-2 h-8 w-8 text-primary hover:bg-accent" disabled={aiLoading === `project-projects.${index}.description`} onClick={() => handleAiSuggestion('project description', `Project name: ${form.getValues(`projects.${index}.name`)}`, `projects.${index}.description`)}>
                                      {aiLoading === `project-projects.${index}.description` ? <Loader2 className="animate-spin" /> : <Sparkles />}
                                      <span className="sr-only">Generate with AI</span>
                                    </Button>
                                  </div>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )} />
                        <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2 text-destructive hover:bg-destructive/10" onClick={() => removeProject(index)}>
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Remove Project</span>
                        </Button>
                    </div>
                ))}
                 <Button type="button" variant="outline" onClick={() => appendProject({ id: generateId(), name: '', description: '' })}>
                    <PlusCircle className="mr-2 h-4 w-4"/> Add Project
                </Button>
            </AccordionContent>
          </AccordionItem>

           <AccordionItem value="skills">
            <AccordionTrigger className="text-xl font-bold font-headline">Skills</AccordionTrigger>
            <AccordionContent className="space-y-4 pt-4">
              <FormField name="skills.content" control={form.control} render={({ field }) => (
                  <FormItem>
                    <FormLabel>Skills</FormLabel>
                     <FormControl>
                      <div className="relative">
                        <Textarea {...field} rows={5} placeholder="e.g. Project Management, React, Public Speaking" className="pr-12" />
                         <Button type="button" size="icon" variant="ghost" className="absolute top-2 right-2 h-8 w-8 text-primary hover:bg-accent" disabled={aiLoading === 'skills-skills.content'} onClick={() => handleAiSuggestion('list of skills', `Current resume context: ${JSON.stringify(allFormData)}`, 'skills.content')}>
                          {aiLoading === 'skills-skills.content' ? <Loader2 className="animate-spin" /> : <Sparkles />}
                          <span className="sr-only">Generate with AI</span>
                        </Button>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
              )} />
            </AccordionContent>
          </AccordionItem>

        </Accordion>
      </form>
    </Form>
  );
}
