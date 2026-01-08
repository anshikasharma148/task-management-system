import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Task, TasksResponse, CreateTaskInput, UpdateTaskInput, TaskStatus } from '@/types/task';
import toast from 'react-hot-toast';

interface UseTasksParams {
  page?: number;
  limit?: number;
  status?: TaskStatus;
  search?: string;
}

export const useTasks = (params: UseTasksParams = {}) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams();
      if (params.page) queryParams.append('page', params.page.toString());
      if (params.limit) queryParams.append('limit', params.limit.toString());
      if (params.status) queryParams.append('status', params.status);
      if (params.search) queryParams.append('search', params.search);

      const response = await api.get<TasksResponse>(
        `/tasks?${queryParams.toString()}`
      );
      setTasks(response.data.tasks);
      setPagination(response.data.pagination);
    } catch (error: any) {
      toast.error('Failed to fetch tasks');
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [params.page, params.limit, params.status, params.search]);

  const createTask = async (input: CreateTaskInput): Promise<Task | null> => {
    try {
      const response = await api.post<Task>('/tasks', input);
      toast.success('Task created successfully');
      fetchTasks();
      return response.data;
    } catch (error: any) {
      toast.error('Failed to create task');
      console.error('Error creating task:', error);
      return null;
    }
  };

  const updateTask = async (
    id: string,
    input: UpdateTaskInput
  ): Promise<Task | null> => {
    try {
      const response = await api.patch<Task>(`/tasks/${id}`, input);
      toast.success('Task updated successfully');
      fetchTasks();
      return response.data;
    } catch (error: any) {
      toast.error('Failed to update task');
      console.error('Error updating task:', error);
      return null;
    }
  };

  const deleteTask = async (id: string): Promise<boolean> => {
    try {
      await api.delete(`/tasks/${id}`);
      toast.success('Task deleted successfully');
      fetchTasks();
      return true;
    } catch (error: any) {
      toast.error('Failed to delete task');
      console.error('Error deleting task:', error);
      return false;
    }
  };

  const toggleTaskStatus = async (id: string): Promise<Task | null> => {
    try {
      const response = await api.patch<Task>(`/tasks/${id}/toggle`);
      toast.success('Task status updated');
      fetchTasks();
      return response.data;
    } catch (error: any) {
      toast.error('Failed to toggle task status');
      console.error('Error toggling task status:', error);
      return null;
    }
  };

  return {
    tasks,
    loading,
    pagination,
    createTask,
    updateTask,
    deleteTask,
    toggleTaskStatus,
    refetch: fetchTasks,
  };
};

