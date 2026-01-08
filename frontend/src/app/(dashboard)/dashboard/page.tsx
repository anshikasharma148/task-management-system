'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { TaskFilters } from '@/components/tasks/TaskFilters';
import { TaskList } from '@/components/tasks/TaskList';
import { Pagination } from '@/components/tasks/Pagination';
import { TaskStats } from '@/components/tasks/TaskStats';
import { CreateTaskModal } from '@/components/tasks/CreateTaskModal';
import { EditTaskModal } from '@/components/tasks/EditTaskModal';
import { DeleteTaskDialog } from '@/components/tasks/DeleteTaskDialog';
import { Button } from '@/components/ui/Button';
import { useTasks } from '@/hooks/useTasks';
import { Task, TaskStatus } from '@/types/task';
import { isAuthenticated } from '@/lib/auth';

export default function DashboardPage() {
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'ALL'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const { tasks, loading, pagination, createTask, updateTask, deleteTask, toggleTaskStatus } =
    useTasks({
      page: currentPage,
      limit: 10,
      status: statusFilter === 'ALL' ? undefined : statusFilter,
      search: searchQuery || undefined,
    });

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push('/login');
    }
  }, [router]);

  const handleCreateTask = async (input: any) => {
    await createTask(input);
  };

  const handleUpdateTask = async (id: string, input: any) => {
    await updateTask(id, input);
    setEditingTask(null);
  };

  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
    setDeletingTask(null);
  };

  const handleToggleTask = async (id: string) => {
    await toggleTaskStatus(id);
  };

  const handleStatusChange = (status: TaskStatus | 'ALL') => {
    setStatusFilter(status);
    setCurrentPage(1); // Reset to first page when filter changes
  };

  const handleSearchChange = (search: string) => {
    setSearchQuery(search);
    setCurrentPage(1); // Reset to first page when search changes
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-semibold text-slate-900 mb-1">
              My Tasks
            </h2>
            <p className="text-slate-600">Manage and organize your tasks efficiently</p>
          </div>
          <Button
            onClick={() => setIsCreateModalOpen(true)}
            variant="primary"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Create Task
          </Button>
        </div>

        {!loading && tasks.length > 0 && (
          <TaskStats tasks={tasks} />
        )}

        <TaskFilters
          status={statusFilter}
          search={searchQuery}
          onStatusChange={handleStatusChange}
          onSearchChange={handleSearchChange}
        />

        <TaskList
          tasks={tasks}
          onEdit={setEditingTask}
          onDelete={setDeletingTask}
          onToggle={handleToggleTask}
          loading={loading}
        />

        <Pagination
          page={pagination.page}
          totalPages={pagination.totalPages}
          onPageChange={setCurrentPage}
        />
      </main>

      <CreateTaskModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateTask}
      />

      <EditTaskModal
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        task={editingTask}
        onSubmit={handleUpdateTask}
      />

      <DeleteTaskDialog
        isOpen={!!deletingTask}
        onClose={() => setDeletingTask(null)}
        task={deletingTask}
        onConfirm={handleDeleteTask}
      />
    </div>
  );
}

