'use client';

import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { Alert, Button, Input, Label, Modal, Stack, Text, useToast } from 'null_ong2-design-system';
import { changeMyPassword } from '@/api/admin/community.api';
import { AdminApiError } from '@/lib/axios/adminAxios';

interface FormValues {
  oldPassword: string;
  newPassword: string;
  confirm: string;
}

const FIELDS = [
  { name: 'oldPassword', label: '지금 비밀번호', autoComplete: 'current-password' },
  { name: 'newPassword', label: '새 비밀번호 (8자 이상)', autoComplete: 'new-password' },
  { name: 'confirm', label: '새 비밀번호 확인', autoComplete: 'new-password' },
] as const;

/** 바꾸면 서버가 모든 기기의 로그인을 끊으므로 다시 로그인하게 한다. */
export function ChangePasswordModal({ isOpen, onClose, onChanged }: { isOpen: boolean; onClose: () => void; onChanged: () => void }) {
  const toast = useToast();
  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm<FormValues>({
    defaultValues: { oldPassword: '', newPassword: '', confirm: '' },
  });
  const mutation = useMutation({
    mutationFn: (v: FormValues) => changeMyPassword(v.oldPassword, v.newPassword),
    onSuccess: () => {
      toast.success('비밀번호를 바꿨습니다. 다시 로그인해주세요.');
      onChanged();
    },
  });
  const close = () => {
    reset();
    mutation.reset();
    onClose();
  };
  const rules = {
    oldPassword: { required: '지금 비밀번호를 입력해주세요.' },
    newPassword: { minLength: { value: 8, message: '8자 이상 입력해주세요.' }, required: '새 비밀번호를 입력해주세요.' },
    confirm: { validate: (v: string) => v === watch('newPassword') || '새 비밀번호와 다릅니다.' },
  };

  return (
    <Modal isOpen={isOpen} onClose={close} title="비밀번호 변경">
      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} noValidate>
        <Stack spacing="lg">
          {mutation.error ? (
            <Alert variant="danger" title="바꾸지 못했습니다">
              {mutation.error instanceof AdminApiError ? mutation.error.message : '잠시 후 다시 시도해주세요.'}
            </Alert>
          ) : null}
          {FIELDS.map((f) => (
            <Stack key={f.name} spacing="sm">
              <Label htmlFor={f.name}>{f.label}</Label>
              <Input id={f.name} type="password" autoComplete={f.autoComplete} {...register(f.name, rules[f.name])} />
              {errors[f.name] ? <Text size="sm" color="danger">{errors[f.name]?.message}</Text> : null}
            </Stack>
          ))}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={close}>취소</Button>
            <Button type="submit" variant="primary" disabled={mutation.isPending}>
              {mutation.isPending ? '바꾸는 중…' : '변경'}
            </Button>
          </div>
        </Stack>
      </form>
    </Modal>
  );
}
