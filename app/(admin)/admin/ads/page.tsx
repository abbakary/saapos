'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Eye,
  Edit,
  Trash2,
  Play,
  Pause,
  Copy,
  BarChart3,
  ArrowUpRight,
  Megaphone,
  Calendar,
  Target,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

// Mock ads data
const mockAds = [
  {
    id: '1',
    title: 'Summer Sale Campaign',
    content: 'Get 20% off on all products this summer!',
    imageUrl: '/placeholder.svg',
    linkUrl: 'https://example.com/summer-sale',
    target: 'all',
    startDate: '2024-06-01',
    endDate: '2024-08-31',
    status: 'active',
    impressions: 12500,
    clicks: 450,
    ctr: 3.6,
  },
  {
    id: '2',
    title: 'New Feature Announcement',
    content: 'Introducing our new inventory management features',
    imageUrl: '/placeholder.svg',
    linkUrl: 'https://example.com/new-features',
    target: 'pro',
    startDate: '2024-05-15',
    endDate: '2024-07-15',
    status: 'active',
    impressions: 8200,
    clicks: 280,
    ctr: 3.4,
  },
  {
    id: '3',
    title: 'Holiday Promotion',
    content: 'Special holiday discounts for all users',
    imageUrl: '/placeholder.svg',
    linkUrl: 'https://example.com/holiday',
    target: 'all',
    startDate: '2024-12-01',
    endDate: '2024-12-31',
    status: 'scheduled',
    impressions: 0,
    clicks: 0,
    ctr: 0,
  },
  {
    id: '4',
    title: 'Enterprise Upgrade',
    content: 'Upgrade to Enterprise for unlimited features',
    imageUrl: '/placeholder.svg',
    linkUrl: 'https://example.com/upgrade',
    target: 'basic',
    startDate: '2024-01-01',
    endDate: '2024-03-31',
    status: 'ended',
    impressions: 15600,
    clicks: 620,
    ctr: 4.0,
  },
  {
    id: '5',
    title: 'Free Trial Extension',
    content: 'Extend your free trial by 30 days',
    imageUrl: '/placeholder.svg',
    linkUrl: 'https://example.com/trial',
    target: 'free',
    startDate: '2024-04-01',
    endDate: '2024-06-30',
    status: 'paused',
    impressions: 5200,
    clicks: 180,
    ctr: 3.5,
  },
];

const stats = {
  totalAds: mockAds.length,
  activeAds: mockAds.filter(a => a.status === 'active').length,
  totalImpressions: mockAds.reduce((sum, a) => sum + a.impressions, 0),
  totalClicks: mockAds.reduce((sum, a) => sum + a.clicks, 0),
  avgCtr: 3.5,
};

const statusColors: Record<string, string> = {
  active: 'bg-success text-success-foreground',
  scheduled: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
  paused: 'bg-warning text-warning-foreground',
  ended: 'bg-muted text-muted-foreground',
};

const targetLabels: Record<string, string> = {
  all: 'All Companies',
  free: 'Free Plan',
  basic: 'Basic Plan',
  pro: 'Pro Plan',
  enterprise: 'Enterprise Plan',
};

export default function AdsPage() {
  const [ads, setAds] = useState(mockAds);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [adToDelete, setAdToDelete] = useState<string | null>(null);

  const filteredAds = ads.filter((ad) => {
    const matchesSearch = ad.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ad.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleToggleStatus = (adId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'paused' : 'active';
    setAds(ads.map(a =>
      a.id === adId ? { ...a, status: newStatus } : a
    ));
    toast.success(`Ad ${newStatus === 'active' ? 'activated' : 'paused'}`);
  };

  const handleDelete = (adId: string) => {
    setAdToDelete(adId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (adToDelete) {
      setAds(ads.filter(a => a.id !== adToDelete));
      toast.success('Ad deleted successfully');
      setDeleteDialogOpen(false);
      setAdToDelete(null);
    }
  };

  const handleDuplicate = (ad: typeof mockAds[0]) => {
    const newAd = {
      ...ad,
      id: String(Date.now()),
      title: `${ad.title} (Copy)`,
      status: 'scheduled' as const,
      impressions: 0,
      clicks: 0,
      ctr: 0,
    };
    setAds([newAd, ...ads]);
    toast.success('Ad duplicated successfully');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">Advertisements</h1>
          <p className="text-muted-foreground">
            Create and manage ads displayed across the platform
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/ads/new">
            <Plus className="mr-2 size-4" />
            Create Ad
          </Link>
        </Button>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Ads</CardTitle>
            <Megaphone className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalAds}</div>
            <p className="text-xs text-muted-foreground">{stats.activeAds} currently active</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Impressions</CardTitle>
            <Eye className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalImpressions.toLocaleString()}</div>
            <p className="text-xs text-success flex items-center">
              <ArrowUpRight className="size-3 mr-1" /> +12% this month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Clicks</CardTitle>
            <Target className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalClicks.toLocaleString()}</div>
            <p className="text-xs text-success flex items-center">
              <ArrowUpRight className="size-3 mr-1" /> +8% this month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg CTR</CardTitle>
            <BarChart3 className="size-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.avgCtr}%</div>
            <p className="text-xs text-muted-foreground">Click-through rate</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters & Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Advertisements</CardTitle>
          <CardDescription>{filteredAds.length} ads found</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search ads..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]">
                <Filter className="mr-2 size-4" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="paused">Paused</SelectItem>
                <SelectItem value="ended">Ended</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Ad</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Impressions</TableHead>
                  <TableHead className="text-right">Clicks</TableHead>
                  <TableHead className="text-right">CTR</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAds.map((ad) => (
                  <TableRow key={ad.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{ad.title}</p>
                        <p className="text-sm text-muted-foreground line-clamp-1">{ad.content}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{targetLabels[ad.target]}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="size-3 text-muted-foreground" />
                        {ad.startDate} - {ad.endDate}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[ad.status]}>
                        {ad.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{ad.impressions.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{ad.clicks.toLocaleString()}</TableCell>
                    <TableCell className="text-right">{ad.ctr}%</TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="size-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/ads/${ad.id}`}>
                              <Eye className="mr-2 size-4" />
                              View Details
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link href={`/admin/ads/${ad.id}/edit`}>
                              <Edit className="mr-2 size-4" />
                              Edit
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDuplicate(ad)}>
                            <Copy className="mr-2 size-4" />
                            Duplicate
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          {ad.status !== 'ended' && (
                            <DropdownMenuItem onClick={() => handleToggleStatus(ad.id, ad.status)}>
                              {ad.status === 'active' ? (
                                <>
                                  <Pause className="mr-2 size-4" />
                                  Pause
                                </>
                              ) : (
                                <>
                                  <Play className="mr-2 size-4" />
                                  Activate
                                </>
                              )}
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem
                            onClick={() => handleDelete(ad.id)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="mr-2 size-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Delete Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Advertisement</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this ad? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete Ad
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
