'use client';

import { AlertCircle, LoaderCircle, Lock, Mail, ShieldCheck } from 'lucide-react';
import React, { useState } from 'react';
import { Alert, AlertDescription } from './ui/alert';
import { Button } from './ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';

interface AdminLoginFormProps {
  onSuccessRedirect?: string;
}

export function AdminLoginForm({
  onSuccessRedirect = '/admin/dashboard',
}: AdminLoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const payload = (await response.json()) as {
        ok: boolean;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        setErrorMessage(payload.error ?? 'Invalid email or password.');
        return;
      }

      if (typeof window !== 'undefined') {
        window.location.assign(onSuccessRedirect);
      }
    } catch {
      setErrorMessage('Network error while signing in. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 sm:p-6 lg:p-8">
      <Card className="w-full max-w-md shadow-portfolio-3">
        <CardHeader className="text-center sm:text-center">
          <div className="mx-auto mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="size-6" />
          </div>
          <CardTitle className="text-xl sm:text-2xl font-bold">
            Admin CMS Sign In
          </CardTitle>
          <CardDescription className="mt-1">
            Manage MD. Tamjid Hossain&apos;s dynamic portfolio content
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} data-admin-login-form>
          <CardContent className="space-y-4">
            {errorMessage && (
              <Alert variant="destructive" role="alert">
                <AlertCircle className="size-4" />
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="admin-email" className="flex items-center gap-1.5">
                <Mail className="size-3.5 text-muted-foreground" />
                Admin Email
              </Label>
              <Input
                id="admin-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="admin@tamjid.ca"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="admin-password" className="flex items-center gap-1.5">
                <Lock className="size-3.5 text-muted-foreground" />
                Password
              </Label>
              <Input
                id="admin-password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
              />
            </div>
          </CardContent>

          <CardFooter className="pt-2">
            <Button
              type="submit"
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <LoaderCircle className="mr-2 size-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Sign In to Admin CMS'
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
