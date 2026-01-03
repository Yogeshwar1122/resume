
'use server';

import { getSuggestedContent as getSuggestedContentFromAI } from '@/ai/flows/ai-suggested-content';
import { getSuggestedTemplate as getSuggestedTemplateFromAI, SuggestedTemplateOutput } from '@/ai/flows/ai-suggested-template';
import { z } from 'zod';

const actionInputSchema = z.object({
  sectionType: z.string(),
  userInfo: z.string(),
});

export async function getSuggestedContent(input: z.infer<typeof actionInputSchema>) {
  const parsedInput = actionInputSchema.safeParse(input);
  if (!parsedInput.success) {
    return { error: 'Invalid input' };
  }

  try {
    const result = await getSuggestedContentFromAI(parsedInput.data);
    return { suggestedContent: result.suggestedContent };
  } catch (e) {
    console.error(e);
    return { error: 'Failed to get AI suggestion.' };
  }
}

// Note: This is not used by the new AI-assisted creation flow, which calls the Genkit flow directly.
// I am leaving it here in case it's needed elsewhere.
const templateActionInputSchema = z.object({
  prompt: z.string(),
});

export async function getSuggestedTemplate(input: z.infer<typeof templateActionInputSchema>): Promise<{ data?: SuggestedTemplateOutput, error?: string }> {
    const parsedInput = templateActionInputSchema.safeParse(input);
    if (!parsedInput.success) {
        return { error: 'Invalid input' };
    }

    try {
        const result = await getSuggestedTemplateFromAI(parsedInput.data);
        return { data: result };
    } catch (e) {
        console.error(e);
        return { error: 'Failed to get AI suggestion.' };
    }
}
