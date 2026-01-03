'use server';
/**
 * @fileOverview An AI-powered resume content suggestion flow.
 *
 * - getSuggestedContent - A function that suggests resume content based on user information.
 * - SuggestedContentInput - The input type for the getSuggestedContent function.
 * - SuggestedContentOutput - The return type for the getSuggestedContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestedContentInputSchema = z.object({
  sectionType: z.string().describe('The type of resume section to generate content for (e.g., experience, education, skills).'),
  userInfo: z.string().describe('The user information to use as context for content generation.'),
});
export type SuggestedContentInput = z.infer<typeof SuggestedContentInputSchema>;

const SuggestedContentOutputSchema = z.object({
  suggestedContent: z.string().describe('The AI-generated content for the resume section.'),
});
export type SuggestedContentOutput = z.infer<typeof SuggestedContentOutputSchema>;

export async function getSuggestedContent(input: SuggestedContentInput): Promise<SuggestedContentOutput> {
  return suggestedContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestedContentPrompt',
  input: {schema: SuggestedContentInputSchema},
  output: {schema: SuggestedContentOutputSchema},
  prompt: `You are an AI assistant designed to help users create compelling resumes.

  Based on the user information provided, generate content for the specified resume section.

  Section Type: {{{sectionType}}}
  User Information: {{{userInfo}}}

  Suggested Content:`, // Removed requirement for JSON output as Genkit auto formats with output schema.
});

const suggestedContentFlow = ai.defineFlow(
  {
    name: 'suggestedContentFlow',
    inputSchema: SuggestedContentInputSchema,
    outputSchema: SuggestedContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
