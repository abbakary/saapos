'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Building2,
  Pill,
  HardHat,
  Warehouse,
  Save,
  X,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Field, FieldLabel, FieldDescription, FieldError, FieldGroup } from '@/components/ui/field';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import type { BusinessType } from '@/lib/types';

const businessTypes = [
  { value: 'retail', label: 'Retail Store', icon: Building2, description: 'General retail, electronics, clothing' },
  { value: 'pharmacy', label: 'Pharmacy', icon: Pill, description: 'Medicine, healthcare with expiry tracking' },
  { value: 'building', label: 'Building Materials', icon: HardHat, description: 'Construction materials with flexible units' },
  { value: 'wholesale', label: 'Wholesale', icon: Warehouse, description: 'Bulk sales with tiered pricing' },
];

const subscriptionPlans = [
  { value: 'free', label: 'Free', description: '1 user, 100 products' },
  { value: 'basic', label: 'Basic - $29/mo', description: '3 users, 500 products' },
  { value: 'pro', label: 'Pro - $79/mo', description: '10 users, unlimited products' },
  { value: 'enterprise', label: 'Enterprise - $199/mo', description: 'Unlimited users & products' },
];

const currencies = [
  { value: 'USD', symbol: '$', label: 'US Dollar ($)' },
  { value: 'EUR', symbol: '€', label: 'Euro (€)' },
  { value: 'GBP', symbol: '£', label: 'British Pound (£)' },
  { value: 'NGN', symbol: '₦', label: 'Nigerian Naira (₦)' },
  { value: 'KES', symbol: 'KSh', label: 'Kenyan Shilling (KSh)' },
  { value: 'ZAR', symbol: 'R', label: 'South African Rand (R)' },
  { value: 'INR', symbol: '₹', label: 'Indian Rupee (₹)' },
];

export default function NewCompanyPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    taxId: '',
    type: '' as BusinessType | '',
    plan: 'basic',
    currency: 'USD',
    adminName: '',
    adminEmail: '',
    adminPassword: '',
    isActive: true,
    sendWelcomeEmail: true,
  });

  const handleChange = (field: string, value: string | boolean) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Company name is required';
    if (!formData.email.trim()) newErrors.email = 'Company email is required';
    if (!formData.type) newErrors.type = 'Business type is required';
    if (!formData.adminName.trim()) newErrors.adminName = 'Admin name is required';
    if (!formData.adminEmail.trim()) newErrors.adminEmail = 'Admin email is required';
    if (!formData.adminPassword.trim()) newErrors.adminPassword = 'Password is required';
    if (formData.adminPassword.length < 6) newErrors.adminPassword = 'Password must be at least 6 characters';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    setIsLoading(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    toast.success('Company created successfully');
    router.push('/admin/companies');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/companies">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Create New Company</h1>
          <p className="text-muted-foreground">
            Register a new business on the platform
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Business Type Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Business Type</CardTitle>
                <CardDescription>Select the type of business being registered</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2">
                  {businessTypes.map((type) => (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => handleChange('type', type.value)}
                      className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                        formData.type === type.value
                          ? 'border-primary bg-primary/5'
                          : 'hover:bg-accent hover:border-primary/50'
                      }`}
                    >
                      <div className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${
                        formData.type === type.value
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted text-muted-foreground'
                      }`}>
                        <type.icon className="size-5" />
                      </div>
                      <div>
                        <p className="font-medium">{type.label}</p>
                        <p className="text-sm text-muted-foreground">{type.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
                {errors.type && <p className="mt-2 text-sm text-destructive">{errors.type}</p>}
              </CardContent>
            </Card>

            {/* Company Information */}
            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
                <CardDescription>Basic details about the business</CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="name">Company Name *</FieldLabel>
                      <Input
                        id="name"
                        placeholder="Enter company name"
                        value={formData.name}
                        onChange={(e) => handleChange('name', e.target.value)}
                      />
                      {errors.name && <FieldError>{errors.name}</FieldError>}
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="email">Company Email *</FieldLabel>
                      <Input
                        id="email"
                        type="email"
                        placeholder="company@example.com"
                        value={formData.email}
                        onChange={(e) => handleChange('email', e.target.value)}
                      />
                      {errors.email && <FieldError>{errors.email}</FieldError>}
                    </Field>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="phone">Phone Number</FieldLabel>
                      <Input
                        id="phone"
                        placeholder="+1 (555) 000-0000"
                        value={formData.phone}
                        onChange={(e) => handleChange('phone', e.target.value)}
                      />
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="taxId">Tax ID / Registration Number</FieldLabel>
                      <Input
                        id="taxId"
                        placeholder="Enter tax ID"
                        value={formData.taxId}
                        onChange={(e) => handleChange('taxId', e.target.value)}
                      />
                    </Field>
                  </div>
                  <Field>
                    <FieldLabel htmlFor="address">Address</FieldLabel>
                    <Textarea
                      id="address"
                      placeholder="Enter full address"
                      value={formData.address}
                      onChange={(e) => handleChange('address', e.target.value)}
                      rows={3}
                    />
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>

            {/* Admin Account */}
            <Card>
              <CardHeader>
                <CardTitle>Admin Account</CardTitle>
                <CardDescription>Create the primary administrator account for this company</CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="adminName">Admin Full Name *</FieldLabel>
                    <Input
                      id="adminName"
                      placeholder="Enter admin name"
                      value={formData.adminName}
                      onChange={(e) => handleChange('adminName', e.target.value)}
                    />
                    {errors.adminName && <FieldError>{errors.adminName}</FieldError>}
                  </Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field>
                      <FieldLabel htmlFor="adminEmail">Admin Email *</FieldLabel>
                      <Input
                        id="adminEmail"
                        type="email"
                        placeholder="admin@company.com"
                        value={formData.adminEmail}
                        onChange={(e) => handleChange('adminEmail', e.target.value)}
                      />
                      {errors.adminEmail && <FieldError>{errors.adminEmail}</FieldError>}
                    </Field>
                    <Field>
                      <FieldLabel htmlFor="adminPassword">Password *</FieldLabel>
                      <Input
                        id="adminPassword"
                        type="password"
                        placeholder="Minimum 6 characters"
                        value={formData.adminPassword}
                        onChange={(e) => handleChange('adminPassword', e.target.value)}
                      />
                      <FieldDescription>Minimum 6 characters</FieldDescription>
                      {errors.adminPassword && <FieldError>{errors.adminPassword}</FieldError>}
                    </Field>
                  </div>
                </FieldGroup>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Subscription & Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Subscription Plan</CardTitle>
              </CardHeader>
              <CardContent>
                <Field>
                  <Select value={formData.plan} onValueChange={(v) => handleChange('plan', v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {subscriptionPlans.map((plan) => (
                        <SelectItem key={plan.value} value={plan.value}>
                          <div>
                            <span className="font-medium">{plan.label}</span>
                            <span className="ml-2 text-muted-foreground text-xs">{plan.description}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Currency</CardTitle>
              </CardHeader>
              <CardContent>
                <Field>
                  <Select value={formData.currency} onValueChange={(v) => handleChange('currency', v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {currencies.map((currency) => (
                        <SelectItem key={currency.value} value={currency.value}>
                          {currency.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Active Status</p>
                    <p className="text-sm text-muted-foreground">Company can access the platform</p>
                  </div>
                  <Switch
                    checked={formData.isActive}
                    onCheckedChange={(v) => handleChange('isActive', v)}
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Send Welcome Email</p>
                    <p className="text-sm text-muted-foreground">Email credentials to admin</p>
                  </div>
                  <Switch
                    checked={formData.sendWelcomeEmail}
                    onCheckedChange={(v) => handleChange('sendWelcomeEmail', v)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex flex-col gap-2">
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <div className="mr-2 size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 size-4" />
                    Create Company
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" className="w-full" asChild>
                <Link href="/admin/companies">
                  <X className="mr-2 size-4" />
                  Cancel
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
