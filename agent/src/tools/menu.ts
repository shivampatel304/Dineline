import { llm } from '@livekit/agents';
import { getMenu } from '../services/menu.ts';

// The LLM reads the description to decide when to use this tool
export const getAllMenuItems = llm.tool({
  name: 'getAllMenuItems',
  description:
    'Get the full menu: dishes, prices, ingredients and what is available. Use this for any question about food, drinks or prices.',
  execute: async () => {
    try {
      return await getMenu();
    } catch (error) {
      console.error('Could not read the menu:', error);
      throw new llm.ToolError('The menu is unavailable right now.');
    }
  },
});

