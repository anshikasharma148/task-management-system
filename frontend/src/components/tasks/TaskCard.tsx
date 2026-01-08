'use client';

import React from 'react';
import { Task, TaskStatus } from '@/types/task';
import { Button } from '@/components/ui/Button';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
  onToggle: (taskId: string) => void;
}

const statusConfig = {
  [TaskStatus.TODO]: {
    bg: 'bg-amber-500',
    text: 'text-amber-800',
    badge: 'bg-amber-50 text-amber-700 border-amber-200',
    icon: '⏳',
  },
  [TaskStatus.IN_PROGRESS]: {
    bg: 'bg-blue-500',
    text: 'text-blue-800',
    badge: 'bg-blue-50 text-blue-700 border-blue-200',
    icon: '🚀',
  },
  [TaskStatus.COMPLETED]: {
    bg: 'bg-emerald-500',
    text: 'text-emerald-800',
    badge: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    icon: '✅',
  },
};

const statusLabels = {
  [TaskStatus.TODO]: 'To Do',
  [TaskStatus.IN_PROGRESS]: 'In Progress',
  [TaskStatus.COMPLETED]: 'Completed',
};

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  onEdit,
  onDelete,
  onToggle,
}) => {
  const config = statusConfig[task.status];

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 p-6 border border-slate-200 hover:border-slate-300">
      {/* Status indicator bar */}
      <div className={`h-1 ${config.bg} rounded-full mb-4 -mx-6 -mt-6`}></div>

      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-bold text-gray-900 flex-1 pr-2">
          {task.title}
        </h3>
        <span
          className={`px-2.5 py-1 rounded-md text-xs font-medium border ${config.badge} flex items-center gap-1 whitespace-nowrap`}
        >
          {statusLabels[task.status]}
        </span>
      </div>

      {task.description && (
        <p className="text-gray-600 mb-6 line-clamp-3 leading-relaxed">
          {task.description}
        </p>
      )}

      <div className="flex flex-wrap gap-2 mb-4">
        <Button
          variant="primary"
          size="sm"
          onClick={() => onToggle(task.id)}
          className="flex-1 min-w-[120px]"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Toggle
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onEdit(task)}
          className="flex-1 min-w-[120px]"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
          Edit
        </Button>
        <Button
          variant="danger"
          size="sm"
          onClick={() => onDelete(task)}
          className="flex-1 min-w-[120px]"
        >
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          Delete
        </Button>
      </div>

      <div className="pt-4 border-t border-slate-100">
        <p className="text-xs text-slate-500 flex items-center">
          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Created {new Date(task.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </p>
      </div>
    </div>
  );
};

