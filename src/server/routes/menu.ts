import { Hono } from 'hono';
import type { UiResponse } from '@devvit/web/shared';
import { reddit } from '@devvit/web/server';
import { createDailyPostOnce } from '../core/post';

export const menu = new Hono();

menu.post('/post-create', async (c) => {
  try {
    // One post per door: a second tap opens today's post instead of a copy.
    const { created, id } = await createDailyPostOnce();
    const post = await reddit.getPostById(id as `t3_${string}`);

    return c.json<UiResponse>(
      {
        ...(created ? {} : { showToast: "Today's door already has a post." }),
        navigateTo: `https://reddit.com${post.permalink}`,
      },
      200
    );
  } catch (error) {
    console.error(`Error creating post: ${error}`);
    return c.json<UiResponse>(
      {
        showToast: 'Failed to create post',
      },
      400
    );
  }
});
