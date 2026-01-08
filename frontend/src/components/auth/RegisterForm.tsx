'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

export const RegisterForm: React.FC = () => {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirmPassword?: string;
  }>({});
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

    // Client-side validation
    if (formData.password !== formData.confirmPassword) {
      setErrors({ confirmPassword: 'Passwords do not match' });
      setIsLoading(false);
      return;
    }

    if (formData.password.length < 6) {
      setErrors({ password: 'Password must be at least 6 characters' });
      setIsLoading(false);
      return;
    }

    try {
      await api.post('/auth/register', {
        email: formData.email,
        password: formData.password,
      });
      toast.success('Registration successful! Please login.');
      router.push('/login');
    } catch (error: any) {
      if (error.response?.data?.details) {
        const validationErrors: {
          email?: string;
          password?: string;
        } = {};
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
          error.response?.data?.error || 'Registration failed. Please try again.';
        toast.error(message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 animate-slide-up">
      <div className="space-y-1">
        <h3 className="text-2xl font-bold text-gray-800">Create Account</h3>
        <p className="text-gray-500">Start managing your tasks today</p>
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
        placeholder="Minimum 6 characters"
        value={formData.password}
        onChange={handleChange}
        error={errors.password}
        required
      />
      <Input
        type="password"
        name="confirmPassword"
        label="Confirm Password"
        placeholder="Re-enter your password"
        value={formData.confirmPassword}
        onChange={handleChange}
        error={errors.confirmPassword}
        required
      />
      
      <Button type="submit" isLoading={isLoading} variant="gradient" className="w-full">
        Create Account
      </Button>
      
      <p className="text-center text-sm text-slate-600">
        Already have an account?{' '}
        <Link
          href="/login"
          className="text-slate-900 hover:text-slate-700 font-semibold hover:underline transition-colors"
        >
          Sign in here
        </Link>
      </p>
    </form>
  );
};

