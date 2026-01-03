'use server';

import { getSuggestedContent as getSuggestedContentFromAI } from '@/ai/flows/ai-suggested-content';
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
