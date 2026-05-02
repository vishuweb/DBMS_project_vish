'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  Avatar,
  Divider,
  Tooltip,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AssignmentIcon from '@mui/icons-material/Assignment';
import LogoutIcon from '@mui/icons-material/Logout';
import SchoolIcon from '@mui/icons-material/School';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { useAuth } from '@/lib/auth';

const SIDEBAR_WIDTH = 260;

function isSidebarLinkActive(pathname: string, href: string | undefined): boolean {
  if (!href) return false;
  if (pathname === href) return true;
  if (href === '/dashboard' || href === '/dashboard/admin') return false;
  return pathname.startsWith(href);
}

/** List-style sub-routes: match detail pages but not sibling `/new`. */
function isSubNavActive(pathname: string, href: string): boolean {
  if (pathname === href) return true;
  if (!pathname.startsWith(`${href}/`)) return false;
  const nextSeg = pathname.slice(href.length + 1).split('/')[0];
  return nextSeg !== 'new';
}

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const isAdmin = user?.role === 'admin';

  const navItems = isAdmin
    ? [
        { label: 'Overview', icon: <DashboardIcon />, href: '/dashboard/admin' },
        {
          label: 'Admin Portal',
          icon: <AdminPanelSettingsIcon />,
          items: [
            { label: 'Company Profiles', href: '/dashboard/admin/companies' },
            { label: 'All JNFs', href: '/dashboard/admin/jnfs' },
            { label: 'All INFs', href: '/dashboard/admin/infs' },
            { label: 'Alumni Applications', href: '/dashboard/admin/alumni' },
          ],
        },
      ]
    : [
        { label: 'Dashboard', icon: <DashboardIcon />, href: '/dashboard' },
        {
          label: 'Recruitment',
          icon: <AssignmentIcon />,
          items: [
            { label: 'My JNFs', href: '/dashboard/jnfs' },
            { label: 'Submit New JNF', href: '/dashboard/jnfs/new' },
            { label: 'My INFs', href: '/dashboard/infs' },
            { label: 'Submit New INF', href: '/dashboard/infs/new' },
          ],
        },
        { label: 'Profile', icon: <AccountCircleIcon />, href: '/dashboard/profile' },
      ];

  return (
    <ProtectedRoute>
      <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#F3F5FA' }}>
        {/* Sidebar */}
        <Drawer
          variant="permanent"
          sx={{
            width: SIDEBAR_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: SIDEBAR_WIDTH,
              boxSizing: 'border-box',
              background: 'linear-gradient(180deg, #1f0101 0%, #4a0000 100%)',
              color: '#fff',
              border: 'none',
              overflowX: 'hidden',
            },
          }}
        >
          {/* Logo / Branding */}
          <Box
            sx={{
              px: 3,
              py: 3,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              borderBottom: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #F4B400, #f97316)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <SchoolIcon sx={{ color: '#fff', fontSize: 22 }} />
            </Box>
            <Box>
              <Typography variant="subtitle1" fontWeight={700} lineHeight={1.2} color="#fff">
                CDC Portal
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.55)', fontSize: '10px' }}>
                IIT (ISM) Dhanbad
              </Typography>
            </Box>
          </Box>

          {/* User Info */}
          <Box sx={{ px: 3, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: 'primary.main',
                fontSize: 14,
                fontWeight: 700,
              }}
            >
              {(user?.name || user?.email || 'C').charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ overflow: 'hidden' }}>
              <Typography variant="body2" fontWeight={600} color="#fff" noWrap>
                {user?.name || 'Company User'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', fontSize: '11px' }} noWrap>
                {user?.email || ''}
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mx: 2 }} />

          {/* Nav Items */}
          <List sx={{ px: 1.5, pt: 2, flex: 1 }}>
            {navItems.map((item) => {
              if (item.items) {
                return (
                  <Box key={item.label} sx={{ mb: 1 }}>
                    <Typography variant="overline" sx={{ px: 2, py: 1, display: 'block', color: 'rgba(255,255,255,0.4)', fontWeight: 700 }}>
                      {item.label}
                    </Typography>
                    {item.items.map(sub => {
                      const isActive = isSubNavActive(pathname, sub.href);
                      return (
                        <Tooltip key={sub.href} title="" placement="right">
                          <ListItemButton
                            component={Link}
                            href={sub.href}
                            selected={isActive}
                            sx={{
                              borderRadius: '10px',
                              mb: 0.5,
                              px: 1.5,
                              py: 1,
                              color: isActive ? '#fff' : 'rgba(255,255,255,0.55)',
                              background: isActive
                                ? 'linear-gradient(90deg, #580000, #a63333)'
                                : 'transparent',
                              '&:hover': {
                                background: isActive
                                  ? 'linear-gradient(90deg, #580000, #a63333)'
                                  : 'rgba(255,255,255,0.06)',
                                color: '#fff',
                              },
                              '&.Mui-selected': {
                                background: 'linear-gradient(90deg, #580000, #a63333)',
                              },
                              transition: 'all 0.2s ease',
                            }}
                          >
                            <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                              <AssignmentIcon fontSize="small" />
                            </ListItemIcon>
                            <ListItemText
                              primary={sub.label}
                              primaryTypographyProps={{ fontSize: 13, fontWeight: isActive ? 600 : 400 }}
                            />
                          </ListItemButton>
                        </Tooltip>
                      );
                    })}
                  </Box>
                );
              }

              const isActive = isSidebarLinkActive(pathname, item.href);
              return (
                <Tooltip key={item.href || item.label} title="" placement="right">
                  <ListItemButton
                    component={Link}
                    href={item.href || '#'}
                    selected={isActive}
                    sx={{
                      borderRadius: '10px',
                      mb: 0.5,
                      px: 1.5,
                      py: 1,
                      color: isActive ? '#fff' : 'rgba(255,255,255,0.55)',
                      background: isActive
                        ? 'linear-gradient(90deg, #580000, #a63333)'
                        : 'transparent',
                      '&:hover': {
                        background: isActive
                          ? 'linear-gradient(90deg, #580000, #a63333)'
                          : 'rgba(255,255,255,0.06)',
                        color: '#fff',
                      },
                      '&.Mui-selected': {
                        background: 'linear-gradient(90deg, #580000, #a63333)',
                      },
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                      {item.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{ fontSize: 14, fontWeight: isActive ? 600 : 400 }}
                    />
                  </ListItemButton>
                </Tooltip>
              );
            })}
          </List>

          {/* Logout */}
          <Box sx={{ px: 1.5, pb: 3 }}>
            <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', mb: 1.5 }} />
            <ListItemButton
              onClick={handleLogout}
              sx={{
                borderRadius: '10px',
                color: 'rgba(255,255,255,0.55)',
                px: 1.5,
                py: 1,
                '&:hover': {
                  background: 'rgba(239,68,68,0.15)',
                  color: '#ef4444',
                },
                transition: 'all 0.2s',
              }}
            >
              <ListItemIcon sx={{ minWidth: 36, color: 'inherit' }}>
                <LogoutIcon />
              </ListItemIcon>
              <ListItemText
                primary="Logout"
                primaryTypographyProps={{ fontSize: 14 }}
              />
            </ListItemButton>
          </Box>
        </Drawer>

        {/* Main content */}
        <Box
          component="main"
          sx={{
            flex: 1,
            overflow: 'auto',
            minHeight: '100vh',
          }}
        >
          {children}
        </Box>
      </Box>
    </ProtectedRoute>
  );
}
