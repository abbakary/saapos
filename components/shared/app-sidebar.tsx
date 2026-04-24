'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Receipt,
  Truck,
  Users,
  CreditCard,
  BarChart3,
  UserCog,
  Settings,
  Store,
  LogOut,
  ChevronDown,
  Building2,
  ShieldCheck,
} from 'lucide-react';
import { useAuthStore } from '@/lib/stores/auth-store';
import { useBusinessFeatures } from '@/lib/hooks/use-business-features';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

interface NavItem {
  title: string;
  url: string;
  icon: React.ElementType;
  roles?: string[];
  requiresFeature?: keyof ReturnType<typeof useBusinessFeatures>;
  children?: { title: string; url: string }[];
}

const mainNavItems: NavItem[] = [
  {
    title: 'Dashboard',
    url: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'POS',
    url: '/dashboard/pos',
    icon: ShoppingCart,
  },
  {
    title: 'Inventory',
    url: '/dashboard/inventory',
    icon: Package,
    children: [
      { title: 'Products', url: '/dashboard/inventory' },
      { title: 'Categories', url: '/dashboard/inventory/categories' },
      { title: 'Stock Adjustments', url: '/dashboard/inventory/adjustments' },
    ],
  },
  {
    title: 'Sales',
    url: '/dashboard/sales',
    icon: Receipt,
    children: [
      { title: 'Transactions', url: '/dashboard/sales' },
      { title: 'Returns', url: '/dashboard/sales/returns' },
    ],
  },
  {
    title: 'Purchases',
    url: '/dashboard/purchases',
    icon: Truck,
    children: [
      { title: 'Orders', url: '/dashboard/purchases' },
      { title: 'Suppliers', url: '/dashboard/purchases/suppliers' },
    ],
  },
  {
    title: 'Customers',
    url: '/dashboard/customers',
    icon: Users,
  },
  {
    title: 'Credits',
    url: '/dashboard/credits',
    icon: CreditCard,
    children: [
      { title: 'Receivables', url: '/dashboard/credits' },
      { title: 'Payables', url: '/dashboard/credits/payables' },
    ],
  },
  {
    title: 'Reports',
    url: '/dashboard/reports',
    icon: BarChart3,
    children: [
      { title: 'Sales Report', url: '/dashboard/reports/sales' },
      { title: 'Inventory Report', url: '/dashboard/reports/inventory' },
      { title: 'Financial Report', url: '/dashboard/reports/financial' },
    ],
  },
];

const managementNavItems: NavItem[] = [
  {
    title: 'Staff',
    url: '/dashboard/staff',
    icon: UserCog,
    roles: ['admin', 'manager'],
  },
  {
    title: 'Settings',
    url: '/dashboard/settings',
    icon: Settings,
    children: [
      { title: 'General', url: '/dashboard/settings' },
      { title: 'Company', url: '/dashboard/settings/company' },
      { title: 'Users', url: '/dashboard/settings/users' },
    ],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user, company, logout } = useAuthStore();
  const features = useBusinessFeatures();

  const isActive = (url: string, hasChildren?: boolean) => {
    if (hasChildren) {
      return pathname.startsWith(url);
    }
    return pathname === url;
  };

  const filterNavItems = (items: NavItem[]) => {
    return items.filter((item) => {
      // Check role requirements
      if (item.roles && user && !item.roles.includes(user.role)) {
        return false;
      }
      // Check feature requirements
      if (item.requiresFeature && !features[item.requiresFeature]) {
        return false;
      }
      return true;
    });
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getBusinessTypeLabel = (type: string | null) => {
    const labels: Record<string, string> = {
      retail: 'Retail Store',
      pharmacy: 'Pharmacy',
      building: 'Building Materials',
      wholesale: 'Wholesale',
    };
    return labels[type || 'retail'] || 'Business';
  };

  return (
    <Sidebar>
      <SidebarHeader className="border-b border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" className="w-full">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                    <Store className="size-4" />
                  </div>
                  <div className="flex flex-1 flex-col gap-0.5 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">
                      {company?.name || 'My Business'}
                    </span>
                    <span className="truncate text-xs text-sidebar-foreground/70">
                      {getBusinessTypeLabel(features.businessType)}
                    </span>
                  </div>
                  <ChevronDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width]"
                align="start"
              >
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/settings/company">
                    <Building2 className="mr-2 size-4" />
                    Company Settings
                  </Link>
                </DropdownMenuItem>
                {user?.role === 'super_admin' && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin">
                      <ShieldCheck className="mr-2 size-4" />
                      Super Admin
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Main Menu</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filterNavItems(mainNavItems).map((item) =>
                item.children ? (
                  <Collapsible
                    key={item.title}
                    defaultOpen={isActive(item.url, true)}
                    className="group/collapsible"
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          tooltip={item.title}
                          isActive={isActive(item.url, true)}
                        >
                          <item.icon />
                          <span>{item.title}</span>
                          <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.children.map((child) => (
                            <SidebarMenuSubItem key={child.title}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={pathname === child.url}
                              >
                                <Link href={child.url}>{child.title}</Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                ) : (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      isActive={isActive(item.url)}
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Management</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {filterNavItems(managementNavItems).map((item) =>
                item.children ? (
                  <Collapsible
                    key={item.title}
                    defaultOpen={isActive(item.url, true)}
                    className="group/collapsible"
                  >
                    <SidebarMenuItem>
                      <CollapsibleTrigger asChild>
                        <SidebarMenuButton
                          tooltip={item.title}
                          isActive={isActive(item.url, true)}
                        >
                          <item.icon />
                          <span>{item.title}</span>
                          <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                        </SidebarMenuButton>
                      </CollapsibleTrigger>
                      <CollapsibleContent>
                        <SidebarMenuSub>
                          {item.children.map((child) => (
                            <SidebarMenuSubItem key={child.title}>
                              <SidebarMenuSubButton
                                asChild
                                isActive={pathname === child.url}
                              >
                                <Link href={child.url}>{child.title}</Link>
                              </SidebarMenuSubButton>
                            </SidebarMenuSubItem>
                          ))}
                        </SidebarMenuSub>
                      </CollapsibleContent>
                    </SidebarMenuItem>
                  </Collapsible>
                ) : (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      isActive={isActive(item.url)}
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton size="lg" className="w-full">
                  <Avatar className="size-8">
                    <AvatarFallback className="bg-sidebar-primary text-sidebar-primary-foreground text-xs">
                      {user ? getInitials(user.name) : 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-1 flex-col gap-0.5 text-left text-sm leading-tight">
                    <span className="truncate font-medium">
                      {user?.name || 'User'}
                    </span>
                    <span className="truncate text-xs text-sidebar-foreground/70">
                      {user?.email || 'user@example.com'}
                    </span>
                  </div>
                  <ChevronDown className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-[--radix-dropdown-menu-trigger-width]"
                align="start"
                side="top"
              >
                <DropdownMenuItem asChild>
                  <Link href="/dashboard/settings">
                    <Settings className="mr-2 size-4" />
                    Settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={logout}
                  className="text-destructive focus:text-destructive"
                >
                  <LogOut className="mr-2 size-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
