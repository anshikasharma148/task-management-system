'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { setTokens } from '@/lib/auth';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

export const LoginForm: React.FC = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<{ email?: string; password?: string }>(
    {}
  );
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});

    try {
      const response = await api.post('/auth/login', formData);
      const { accessToken, refreshToken } = response.data;

      setTokens(accessToken, refreshToken);
      toast.success('Login successful!');
      router.push('/dashboard');
    } catch (error: any) {
      if (error.response?.data?.details) {
        const validationErrors: { email?: string; password?: string } = {};
        error.response.data.details.forEach((detail: any) => {
          if (detail.path.includes('email')) {
            validationErrors.email = detail.message;
          }
          if (detail.path.includes('password')) {
            validationErrors.password = detail.message;
          }
        });
        setErrors(validationErrors);
      } else {
        const message =
          error.response?.data?.error || 'Login failed. Please try again.';
        toast.error(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
      <div className="space-y-1">
        <h3 className="text-2xl font-bold text-gray-800">Welcome Back!</h3>
        <p className="text-gray-500">Sign in to continue to your tasks</p>
      </div>
      
      <Input
        type="email"
        name="email"
        label="Email Address"
        placeholder="you@example.com"
        value={formData.email}
        onChange={handleChange}
        error={errors.email}
        required
      />
      <Input
        type="password"
        name="password"
        label="Password"
        placeholder="Enter your password"
        value={formData.password}
        onChange={handleChange}
        error={errors.password}
        required
      />
      
      <Button type="submit" isLoading={isLoading} variant="gradient" className="w-full">
        Sign In
      </Button>
      
      <p className="text-center text-sm text-slate-600">
        Don't have an account?{' '}
        <Link
          href="/register"
          className="text-slate-900 hover:text-slate-700 font-semibold hover:underline transition-colors"
        >
          Create one now
        </Link>
      </p>
    </form>
  );
};

