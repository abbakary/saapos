'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Store, Eye, EyeOff, Building2, Pill, HardHat, Warehouse } from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldLabel, FieldError, FieldGroup, FieldDescription } from '@/components/ui/field';
import { Spinner } from '@/components/ui/spinner';
import type { BusinessType } from '@/lib/types';

const businessTypes: { value: BusinessType; label: string; description: string; icon: React.ReactNode }[] = [
  {
    value: 'retail',
    label: 'Retail Store',
    description: 'General retail, electronics, clothing, etc.',
    icon: <Building2 className="size-5" />,
  },
  {
    value: 'pharmacy',
    label: 'Pharmacy',
    description: 'Medicine, healthcare products with expiry tracking',
    icon: <Pill className="size-5" />,
  },
  {
    value: 'building',
    label: 'Building Materials',
    description: 'Construction materials with weight/length units',
    icon: <HardHat className="size-5" />,
  },
  {
    value: 'wholesale',
    label: 'Wholesale',
    description: 'Bulk sales with custom pricing tiers',
    icon: <Warehouse className="size-5" />,
  },
];

export default function RegisterPage() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useAuthStore();
  
  const [step, setStep] = useState<1 | 2>(1);
  const [businessType, setBusinessType] = useState<BusinessType | null>(null);
  const [companyName, setCompanyName] = useState('');
  const [userName, setUserName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState('');

  const handleBusinessSelect = (type: BusinessType) => {
    setBusinessType(type);
    setStep(2);
  };

  const handleBack = () => {
    setStep(1);
    setLocalError('');
    clearError();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    clearError();

    if (!businessType || !companyName || !userName || !email || !password) {
      setLocalError('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }

    const success = await register({
      businessType,
      companyName,
      userName,
      email,
      password,
    });

    if (success) {
      router.push('/dashboard');
    }
  };

  return (
    <Card className="shadow-lg">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Store className="size-6" />
        </div>
        <CardTitle className="text-2xl">Create Account</CardTitle>
        <CardDescription>
          {step === 1 ? 'Select your business type' : 'Enter your details'}
        </CardDescription>
      </CardHeader>

      {step === 1 ? (
        <CardContent>
          <div className="grid gap-3">
            {businessTypes.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => handleBusinessSelect(type.value)}
                className="flex items-start gap-4 rounded-lg border p-4 text-left transition-colors hover:bg-accent hover:border-primary"
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  {type.icon}
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">{type.label}</h3>
                  <p className="text-sm text-muted-foreground">{type.description}</p>
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      ) : (
        <form onSubmit={handleSubmit}>
          <CardContent>
            <FieldGroup>
              <div className="mb-2 flex items-center gap-2 rounded-lg bg-muted/50 p-3">
                <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary">
                  {businessTypes.find(t => t.value === businessType)?.icon}
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {businessTypes.find(t => t.value === businessType)?.label}
                  </p>
                  <button
                    type="button"
                    onClick={handleBack}
                    className="text-xs text-primary hover:underline"
                  >
                    Change
                  </button>
                </div>
              </div>

              <Field>
                <FieldLabel htmlFor="companyName">Company/Shop Name</FieldLabel>
                <Input
                  id="companyName"
                  placeholder="Enter your company name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  disabled={isLoading}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="userName">Your Name</FieldLabel>
                <Input
                  id="userName"
                  placeholder="Enter your full name"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  disabled={isLoading}
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="email">Email</FieldLabel>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  autoComplete="email"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    autoComplete="new-password"
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                <FieldDescription>Minimum 6 characters</FieldDescription>
              </Field>

              <Field>
                <FieldLabel htmlFor="confirmPassword">Confirm Password</FieldLabel>
                <Input
                  id="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={isLoading}
                  autoComplete="new-password"
                />
              </Field>

              {(error || localError) && (
                <FieldError>{error || localError}</FieldError>
              )}
            </FieldGroup>
          </CardContent>

          <CardFooter className="flex flex-col gap-4">
            <div className="flex w-full gap-3">
              <Button type="button" variant="outline" onClick={handleBack} disabled={isLoading}>
                Back
              </Button>
              <Button type="submit" className="flex-1" disabled={isLoading}>
                {isLoading ? <Spinner className="mr-2" /> : null}
                {isLoading ? 'Creating...' : 'Create Account'}
              </Button>
            </div>
            
            <p className="text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Sign In
              </Link>
            </p>
          </CardFooter>
        </form>
      )}

      {step === 1 && (
        <CardFooter className="flex justify-center">
          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-primary hover:underline">
              Sign In
            </Link>
          </p>
        </CardFooter>
      )}
    </Card>
  );
}
