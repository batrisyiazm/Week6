
import { supabase } from './supabase';

// Fetch the current user's tasks
export async function fetchTasks() {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data;
}

// Create a new task
export async function createTask(title) {
  const { data, error } = await supabase.functions.invoke(
    'create-task',
    {
      body: { title },
    }
  );

  if (error) throw error;

  return data.task;
}

// Toggle task completion
export async function toggleTask(taskId, isCompleted) {
  const { data, error } = await supabase.functions.invoke(
    'toggle-task',
    {
      body: {
        taskId,
        isCompleted,
      },
    }
  );

  if (error) throw error;

  return data.task;
}

// Delete a task
export async function deleteTask(taskId) {
  const { data, error } = await supabase.functions.invoke(
    'delete-task',
    {
      body: { taskId },
    }
  );

  if (error) throw error;

  return data;
}

// Listen for realtime task changes
export function subscribeToTasks(userId, callback) {
  return supabase
    .channel(`tasks-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'tasks',
        filter: `user_id=eq.${userId}`,
      },
      callback
    )
    .subscribe();
}
