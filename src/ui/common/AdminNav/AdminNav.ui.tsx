'use client';

import Link from 'next/link';
import clsx from 'clsx';
import { Badge, Stack, Text } from 'null_ong2-design-system';
import type { AdminNavProps } from './AdminNav.types';

export function AdminNav({ items, currentPath, role, pendingCounts = {} }: AdminNavProps) {
  const visibleItems = items.filter((item) => item.allowedRoles.includes(role));

  return (
    <nav aria-label="admin sections">
      <Stack spacing="1">
        {visibleItems.map((item) => {
          const isActive =
            currentPath === item.href || currentPath.startsWith(`${item.href}/`);
          const pending = pendingCounts[item.href] ?? 0;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'flex items-center justify-between rounded-md px-3 py-2 text-sm transition-colors',
                isActive
                  ? 'bg-admin-accent/10 text-admin-accent font-medium'
                  : 'text-gray-700 hover:bg-gray-100',
              )}
            >
              <Text size="sm">{item.label}</Text>
              {pending > 0 ? (
                <Badge variant="danger" size="sm" aria-label={`처리할 ${item.label} ${pending}건`}>
                  {pending}
                </Badge>
              ) : null}
            </Link>
          );
        })}
      </Stack>
    </nav>
  );
}
