
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { getSupabaseClient } from '../_shared/auth.ts';

Deno.serve(async (req) => {

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders,
    });
  }

  if (req.method !== 'POST') {
    return jsonResponse(
      { error: 'Method not allowed' },
      405
    );
  }

  const authHeader = req.headers.get('Authorization');

  if (!authHeader) {
    return jsonResponse(
      { error: 'Unauthorized' },
      401
    );
  }

  try {
    const supabase = getSupabaseClient(authHeader);

    // Verify authenticated user
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return jsonResponse(
        { error: 'Invalid authentication' },
        401
      );
    }

    const body = await req.json();

    const title = typeof body.title === 'string'
      ? body.title.trim()
      : '';

    // Validate task title
    if (!title || title.length > 120) {
      return jsonResponse(
        { error: 'Task title must be between 1 and 120 characters' },
        400
      );
    }

    // Create task for authenticated user
    const { data, error } = await supabase
      .from('tasks')
      .insert({
        title,
        user_id: user.id,
        is_completed: false,
      })
      .select()
      .single();

    if (error) throw error;

    return jsonResponse(
      { task: data },
      201
    );

  } catch (error) {
    console.error('Create task error:', error);

    return jsonResponse(
      { error: 'Unable to create task' },
      500
    );
  }
});
