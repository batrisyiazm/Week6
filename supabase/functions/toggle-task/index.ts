
import { corsHeaders, jsonResponse } from '../_shared/cors.ts';
import { getSupabaseClient } from '../_shared/auth.ts';

Deno.serve(async (req) => {

  // Handle CORS preflight request
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders,
    });
  }

  // Only allow POST requests
  if (req.method !== 'POST') {
    return jsonResponse(
      { error: 'Method not allowed' },
      405
    );
  }

  // Check authentication header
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

    // Get request data
    const { taskId, isCompleted } = await req.json();

    // Validate input
    if (
      typeof taskId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(taskId) ||
      typeof isCompleted !== 'boolean'
    ) {
      return jsonResponse(
        { error: 'Invalid input' },
        400
      );
    }

    // Update only the authenticated user's task
    const { data, error } = await supabase
      .from('tasks')
      .update({
        is_completed: isCompleted,
        updated_at: new Date().toISOString(),
      })
      .eq('id', taskId)
      .eq('user_id', user.id)
      .select()
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return jsonResponse(
        { error: 'Task not found' },
        404
      );
    }

    return jsonResponse({ task: data });

  } catch (error) {
    console.error('Toggle task error:', error);

    return jsonResponse(
      { error: 'Unable to update task' },
      500
    );
  }
});
