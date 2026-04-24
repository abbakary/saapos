'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Save,
  X,
  Upload,
  Image as ImageIcon,
  Calendar,
  Link2,
  Megaphone,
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
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';

const targetOptions = [
  { value: 'all', label: 'All Companies' },
  { value: 'free', label: 'Free Plan Only' },
  { value: 'basic', label: 'Basic Plan Only' },
  { value: 'pro', label: 'Pro Plan Only' },
  { value: 'enterprise', label: 'Enterprise Plan Only' },
  { value: 'custom', label: 'Select Specific Companies' },
];

const placementOptions = [
  { value: 'dashboard', label: 'Dashboard Banner', description: 'Shown on the main dashboard' },
  { value: 'pos', label: 'POS Screen', description: 'Shown on the point of sale screen' },
  { value: 'sidebar', label: 'Sidebar', description: 'Shown in the sidebar navigation' },
  { value: 'modal', label: 'Modal Popup', description: 'Shown as a popup on login' },
];

export default function NewAdPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    title: '',
    content: '',
    imageUrl: '',
    linkUrl: '',
    target: 'all',
    placements: ['dashboard'],
    startDate: '',
    endDate: '',
    isActive: true,
  });

  const handleChange = (field: string, value: string | boolean | string[]) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: '' });
    }
  };

  const handlePlacementToggle = (placement: string) => {
    const newPlacements = formData.placements.includes(placement)
      ? formData.placements.filter(p => p !== placement)
      : [...formData.placements, placement];
    handleChange('placements', newPlacements);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.content.trim()) newErrors.content = 'Content is required';
    if (!formData.startDate) newErrors.startDate = 'Start date is required';
    if (!formData.endDate) newErrors.endDate = 'End date is required';
    if (formData.placements.length === 0) newErrors.placements = 'Select at least one placement';

    if (formData.startDate && formData.endDate && new Date(formData.endDate) < new Date(formData.startDate)) {
      newErrors.endDate = 'End date must be after start date';
    }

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

    toast.success('Advertisement created successfully');
    router.push('/admin/ads');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/admin/ads">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Create Advertisement</h1>
          <p className="text-muted-foreground">
            Create a new ad to display across the platform
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle>Ad Content</CardTitle>
                <CardDescription>Basic information about your advertisement</CardDescription>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="title">Title *</FieldLabel>
                    <Input
                      id="title"
                      placeholder="Enter ad title"
                      value={formData.title}
                      onChange={(e) => handleChange('title', e.target.value)}
                    />
                    {errors.title && <FieldError>{errors.title}</FieldError>}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="content">Content *</FieldLabel>
                    <Textarea
                      id="content"
                      placeholder="Enter ad content or description"
                      value={formData.content}
                      onChange={(e) => handleChange('content', e.target.value)}
                      rows={4}
                    />
                    <FieldDescription>This text will be displayed in the ad</FieldDescription>
                    {errors.content && <FieldError>{errors.content}</FieldError>}
                  </Field>

                  <Field>
                    <FieldLabel htmlFor="linkUrl">Link URL</FieldLabel>
                    <div className="relative">
                      <Link2 className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="linkUrl"
                        placeholder="https://example.com/landing-page"
                        value={formData.linkUrl}
                        onChange={(e) => handleChange('linkUrl', e.target.value)}
                        className="pl-8"
                      />
                    </div>
                    <FieldDescription>Where users will be redirected when clicking the ad</FieldDescription>
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>

            {/* Media */}
            <Card>
              <CardHeader>
                <CardTitle>Media</CardTitle>
                <CardDescription>Upload an image for your advertisement</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed rounded-lg p-8 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="flex size-12 items-center justify-center rounded-lg bg-muted">
                      <ImageIcon className="size-6 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="font-medium">Drop image here or click to upload</p>
                      <p className="text-sm text-muted-foreground">Recommended size: 1200x628 pixels</p>
                    </div>
                    <Button type="button" variant="outline">
                      <Upload className="mr-2 size-4" />
                      Upload Image
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Placement */}
            <Card>
              <CardHeader>
                <CardTitle>Placement</CardTitle>
                <CardDescription>Where should this ad be displayed?</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-3 sm:grid-cols-2">
                  {placementOptions.map((placement) => (
                    <button
                      key={placement.value}
                      type="button"
                      onClick={() => handlePlacementToggle(placement.value)}
                      className={`flex items-start gap-3 rounded-lg border p-4 text-left transition-colors ${
                        formData.placements.includes(placement.value)
                          ? 'border-primary bg-primary/5'
                          : 'hover:bg-accent hover:border-primary/50'
                      }`}
                    >
                      <Checkbox
                        checked={formData.placements.includes(placement.value)}
                        onCheckedChange={() => handlePlacementToggle(placement.value)}
                      />
                      <div>
                        <p className="font-medium">{placement.label}</p>
                        <p className="text-sm text-muted-foreground">{placement.description}</p>
                      </div>
                    </button>
                  ))}
                </div>
                {errors.placements && <p className="mt-2 text-sm text-destructive">{errors.placements}</p>}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Target Audience */}
            <Card>
              <CardHeader>
                <CardTitle>Target Audience</CardTitle>
              </CardHeader>
              <CardContent>
                <Field>
                  <Select value={formData.target} onValueChange={(v) => handleChange('target', v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {targetOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>Who should see this ad?</FieldDescription>
                </Field>
              </CardContent>
            </Card>

            {/* Schedule */}
            <Card>
              <CardHeader>
                <CardTitle>Schedule</CardTitle>
              </CardHeader>
              <CardContent>
                <FieldGroup>
                  <Field>
                    <FieldLabel htmlFor="startDate">Start Date *</FieldLabel>
                    <div className="relative">
                      <Calendar className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="startDate"
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => handleChange('startDate', e.target.value)}
                        className="pl-8"
                      />
                    </div>
                    {errors.startDate && <FieldError>{errors.startDate}</FieldError>}
                  </Field>
                  <Field>
                    <FieldLabel htmlFor="endDate">End Date *</FieldLabel>
                    <div className="relative">
                      <Calendar className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        id="endDate"
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => handleChange('endDate', e.target.value)}
                        className="pl-8"
                      />
                    </div>
                    {errors.endDate && <FieldError>{errors.endDate}</FieldError>}
                  </Field>
                </FieldGroup>
              </CardContent>
            </Card>

            {/* Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Settings</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">Active on Save</p>
                    <p className="text-sm text-muted-foreground">Start showing immediately</p>
                  </div>
                  <Switch
                    checked={formData.isActive}
                    onCheckedChange={(v) => handleChange('isActive', v)}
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
                    <Megaphone className="mr-2 size-4" />
                    Create Advertisement
                  </>
                )}
              </Button>
              <Button type="button" variant="outline" className="w-full" asChild>
                <Link href="/admin/ads">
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
