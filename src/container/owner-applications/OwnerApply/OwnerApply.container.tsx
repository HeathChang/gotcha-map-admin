'use client';

import Link from 'next/link';
import { useMutation } from '@tanstack/react-query';
import { Box, Container, Heading, Stack, Text } from 'null_ong2-design-system';
import { createOwnerApplication } from '@/api/admin/community.api';
import { AdminApiError } from '@/lib/axios/adminAxios';
import { OwnerApplyForm } from '@/ui/owner-applications/OwnerApplyForm/OwnerApplyForm.ui';

export function OwnerApplyContainer() {
  const mutation = useMutation({ mutationFn: createOwnerApplication });

  return (
    <Box display="flex" width="100%" style={{ minHeight: '100vh', alignItems: 'center', justifyContent: 'center', padding: '24px 0' }}>
      <Container maxWidth="sm">
        <Box padding="xl" bg="white" borderRadius="lg" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.06)' }}>
          {mutation.isSuccess ? (
            <Stack spacing="lg">
              <Heading as="h1" size="lg">
                신청을 받았습니다
              </Heading>
              <Text size="sm" color="muted">
                매장에 전화로 확인한 뒤, 적어 주신 연락처로 로그인 방법을 알려 드립니다.
              </Text>
              <Link href="/login" className="text-sm text-admin-accent underline">
                로그인 화면으로
              </Link>
            </Stack>
          ) : (
            <OwnerApplyForm
              onSubmit={(values) => mutation.mutate({ ...values, businessNumber: values.businessNumber || undefined, message: values.message || undefined })}
              isSubmitting={mutation.isPending}
              errorMessage={
                mutation.error ? (mutation.error instanceof AdminApiError ? mutation.error.message : '잠시 후 다시 시도해주세요.') : null
              }
            />
          )}
        </Box>
      </Container>
    </Box>
  );
}
