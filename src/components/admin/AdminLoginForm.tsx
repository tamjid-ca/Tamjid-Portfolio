'use client';

import {
  AlertCircle,
  LoaderCircle,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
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
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from './ui/field';
import { Input } from './ui/input';

interface AdminLoginFormProps {
  onSuccessRedirect?: string;
}

export function AdminLoginForm({
  onSuccessRedirect = '/admin/dashboard',
}: AdminLoginFormProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedEmail = email.trim();
    const nextErrors: { email?: string; password?: string } = {};
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      nextErrors.email = 'Please enter a valid admin email address.';
    }
    if (!password) {
      nextErrors.password = 'Password is required.';
    }

    if (nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setIsLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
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
        <CardHeader className="justify-items-center text-center">
          <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="size-6" />
          </div>
          <CardTitle className="text-xl font-bold sm:text-2xl">
            Admin CMS Sign In
          </CardTitle>
          <CardDescription className="mt-1">
            Manage MD. Tamjid Hossain&apos;s dynamic portfolio content
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit} data-admin-login-form noValidate>
          <CardContent className="flex flex-col gap-4">
            {errorMessage && (
              <Alert variant="destructive" role="alert">
                <AlertCircle className="size-4" />
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            )}

            <FieldGroup className="gap-4">
              <Field data-invalid={fieldErrors.email ? 'true' : undefined}>
                <FieldLabel
                  htmlFor="admin-email"
                  className="flex items-center gap-1.5"
                >
                  <Mail className="size-3.5 text-muted-foreground" />
                  Admin Email
                </FieldLabel>
                <Input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@tamjid.ca"
                  value={email}
                  aria-invalid={fieldErrors.email ? true : undefined}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email) {
                      setFieldErrors((prev) => ({ ...prev, email: undefined }));
                    }
                  }}
                  disabled={isLoading}
                />
                <FieldError>{fieldErrors.email}</FieldError>
              </Field>

              <Field data-invalid={fieldErrors.password ? 'true' : undefined}>
                <FieldLabel
                  htmlFor="admin-password"
                  className="flex items-center gap-1.5"
                >
                  <Lock className="size-3.5 text-muted-foreground" />
                  Password
                </FieldLabel>
                <Input
                  id="admin-password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  aria-invalid={fieldErrors.password ? true : undefined}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({
                        ...prev,
                        password: undefined,
                      }));
                    }
                  }}
                  disabled={isLoading}
                />
                <FieldError>{fieldErrors.password}</FieldError>
              </Field>
            </FieldGroup>
          </CardContent>

          <CardFooter className="pt-4">
            <Button type="submit" className="w-full" disabled={isLoading}>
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
