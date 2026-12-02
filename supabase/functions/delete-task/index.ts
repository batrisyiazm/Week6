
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

    const { taskId } = await req.json();

    // Validate task ID
    if (
      typeof taskId !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(taskId)
    ) {
      return jsonResponse(
        { error: 'Invalid task ID' },
        400
      );
    }

    // Delete only the authenticated user's task
    const { data, error } = await supabase
      .from('tasks')
      .delete()
      .eq('id', taskId)
      .eq('user_id', user.id)
      .select('id')
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      return jsonResponse(
        { error: 'Task not found' },
        404
      );
    }

    return jsonResponse({
      message: 'Task deleted successfully',
    });

  } catch (error) {
    console.error('Delete task error:', error);

    return jsonResponse(
      { error: 'Unable to delete task' },
      500
    );
  }
});
