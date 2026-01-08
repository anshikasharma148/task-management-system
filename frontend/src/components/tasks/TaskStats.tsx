'use client';

import React from 'react';
import { Task, TaskStatus } from '@/types/task';

interface TaskStatsProps {
  tasks: Task[];
}

export const TaskStats: React.FC<TaskStatsProps> = ({ tasks }) => {
  const stats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === TaskStatus.TODO).length,
    inProgress: tasks.filter((t) => t.status === TaskStatus.IN_PROGRESS).length,
    completed: tasks.filter((t) => t.status === TaskStatus.COMPLETED).length,
  };

  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  const statCards = [
    {
      label: 'Total Tasks',
      value: stats.total,
      icon: '📋',
      color: 'slate',
      bg: 'bg-slate-50',
    },
    {
      label: 'To Do',
      value: stats.todo,
      icon: '⏳',
      color: 'amber',
      bg: 'bg-amber-50',
    },
    {
      label: 'In Progress',
      value: stats.inProgress,
      icon: '🚀',
      color: 'blue',
      bg: 'bg-blue-50',
    },
    {
      label: 'Completed',
      value: stats.completed,
      icon: '✅',
      color: 'emerald',
      bg: 'bg-emerald-50',
    },
  ];

  const colorClasses: Record<string, string> = {
    slate: 'bg-slate-600 text-white',
    amber: 'bg-amber-500 text-white',
    blue: 'bg-blue-600 text-white',
    emerald: 'bg-emerald-600 text-white',
  };

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {statCards.map((stat) => (
        <div
          key={stat.label}
          className="bg-white rounded-lg p-5 shadow-sm hover:shadow-md transition-all duration-200 border border-slate-200"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl">{stat.icon}</span>
            <div
              className={`w-10 h-10 rounded-lg ${colorClasses[stat.color]} flex items-center justify-center text-white font-semibold text-base`}
            >
              {stat.value}
            </div>
          </div>
          <p className="text-sm font-medium text-slate-600">{stat.label}</p>
        </div>
      ))}
      
      {stats.total > 0 && (
        <div className="col-span-2 lg:col-span-4 bg-slate-900 rounded-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-400 mb-1">Completion Rate</p>
              <p className="text-3xl font-semibold">{completionRate}%</p>
            </div>
            <div className="w-20 h-20 relative">
              <svg className="transform -rotate-90 w-20 h-20">
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="6"
                  fill="none"
                />
                <circle
                  cx="40"
                  cy="40"
                  r="32"
                  stroke="white"
                  strokeWidth="6"
                  fill="none"
                  strokeDasharray={`${(completionRate / 100) * 201} 201`}
                  strokeLinecap="round"
                  className="transition-all duration-1000"
                />
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

