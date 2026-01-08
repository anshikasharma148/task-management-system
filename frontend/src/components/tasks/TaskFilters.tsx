'use client';

import React from 'react';
import { Input } from '@/components/ui/Input';
import { TaskStatus } from '@/types/task';

interface TaskFiltersProps {
  status: TaskStatus | 'ALL';
  search: string;
  onStatusChange: (status: TaskStatus | 'ALL') => void;
  onSearchChange: (search: string) => void;
}

export const TaskFilters: React.FC<TaskFiltersProps> = ({
  status,
  search,
  onStatusChange,
  onSearchChange,
}) => {
  const statusOptions: Array<{ value: TaskStatus | 'ALL'; label: string; icon: string }> = [
    { value: 'ALL', label: 'All Tasks', icon: '📋' },
    { value: TaskStatus.TODO, label: 'To Do', icon: '⏳' },
    { value: TaskStatus.IN_PROGRESS, label: 'In Progress', icon: '🚀' },
    { value: TaskStatus.COMPLETED, label: 'Completed', icon: '✅' },
  ];

  return (
    <div className="space-y-4 mb-8 animate-fade-in">
      <div className="flex flex-col lg:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <svg
              className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <input
              type="text"
              placeholder="Search tasks by title..."
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-500 focus:border-slate-500 transition-all bg-white"
            />
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {statusOptions.map((option) => (
            <button
              key={option.value}
              onClick={() => onStatusChange(option.value)}
              className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                status === option.value
                  ? 'bg-slate-900 text-white'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-300 hover:border-slate-400'
              }`}
            >
              <span className="mr-2">{option.icon}</span>
              {option.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

