'use server';
/**
 * @fileOverview An AI-powered resume template suggestion flow.
 *
 * - getSuggestedTemplate - A function that suggests template details based on a user prompt.
 * - SuggestedTemplateInput - The input type for the getSuggestedTemplate function.
 * - SuggestedTemplateOutput - The return type for the getSuggestedTemplate function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestedTemplateInputSchema = z.object({
  prompt: z.string().describe('The user\'s prompt describing the desired template.'),
});
export type SuggestedTemplateInput = z.infer<typeof SuggestedTemplateInputSchema>;

const SuggestedTemplateOutputSchema = z.object({
  name: z.string().describe('A creative and descriptive name for the resume template.'),
  category: z.string().describe('A single, relevant category for the template (e.g., "Creative", "Tech", "Corporate").'),
  description: z.string().describe('A concise, one-to-two sentence description of the template\'s style and purpose.'),
});
export type SuggestedTemplateOutput = z.infer<typeof SuggestedTemplateOutputSchema>;

export async function getSuggestedTemplate(input: SuggestedTemplateInput): Promise<SuggestedTemplateOutput> {
  return suggestedTemplateFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestedTemplatePrompt',
  input: {schema: SuggestedTemplateInputSchema},
  output: {schema: SuggestedTemplateOutputSchema},
  prompt: `You are an expert resume designer. Based on the user's prompt, generate a name, a single category, and a short description for a new resume template.

  Prompt: {{{prompt}}}
  `,
});

const suggestedTemplateFlow = ai.defineFlow(
  {
    name: 'suggestedTemplateFlow',
    inputSchema: SuggestedTemplateInputSchema,
    outputSchema: SuggestedTemplateOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
