'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Alert, Button, Checkbox, Heading, Input, Label, Stack, Text, Textarea } from 'null_ong2-design-system';

// BE createOwnerApplicationSchema 와 같은 규칙. 하이픈은 서버가 뺀다.
const schema = z.object({
  storeName: z.string().trim().min(1, '매장 이름을 입력해주세요.').max(255),
  applicantName: z.string().trim().min(1, '이름을 입력해주세요.').max(50),
  phone: z.string().trim().regex(/^0[\d\s-]{7,13}$/, '전화번호를 확인해주세요.'),
  email: z.string().trim().email('이메일을 확인해주세요.'),
  businessNumber: z.string().trim().regex(/^(\d{3}-?\d{2}-?\d{5})?$/, '사업자등록번호는 숫자 10자리입니다.'),
  message: z.string().trim().max(500),
  agreed: z.boolean().refine((v) => v, '개인정보 수집에 동의해주세요.'),
});
export type OwnerApplyFormValues = z.infer<typeof schema>;

interface OwnerApplyFormProps {
  onSubmit: (values: OwnerApplyFormValues) => void;
  isSubmitting: boolean;
  errorMessage: string | null;
}

const FIELDS = [
  { name: 'storeName', label: '매장 이름과 지점', type: 'text', required: true, placeholder: '예: 가챠샵 홍대점', autoComplete: 'organization' },
  { name: 'applicantName', label: '이름', type: 'text', required: true, placeholder: '', autoComplete: 'name' },
  { name: 'phone', label: '전화번호', type: 'tel', required: true, placeholder: '010-0000-0000', autoComplete: 'tel' },
  { name: 'email', label: '이메일', type: 'email', required: true, placeholder: '로그인할 때 쓸 주소', autoComplete: 'email' },
  { name: 'businessNumber', label: '사업자등록번호', type: 'text', required: false, placeholder: '적어 주시면 확인이 빨라집니다', autoComplete: 'off' },
] as const;

export function OwnerApplyForm({ onSubmit, isSubmitting, errorMessage }: OwnerApplyFormProps) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<OwnerApplyFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { storeName: '', applicantName: '', phone: '', email: '', businessNumber: '', message: '', agreed: false },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing="lg">
        <Stack spacing="xs">
          <Heading as="h1" size="lg">
            매장 관리자 신청
          </Heading>
          <Text size="sm" color="muted">
            가챠맵에 있는 내 매장의 정보, 상품, 가격을 직접 관리할 수 있습니다. 확인한 뒤 연락드립니다.
          </Text>
        </Stack>
        {errorMessage ? (
          <Alert variant="danger" title="신청하지 못했습니다">
            {errorMessage}
          </Alert>
        ) : null}
        {FIELDS.map((field) => (
          <Stack key={field.name} spacing="sm">
            <Label htmlFor={field.name} required={field.required}>
              {field.label}
            </Label>
            <Input
              id={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              placeholder={field.placeholder}
              {...register(field.name)}
            />
            {errors[field.name] ? <Text size="sm" color="danger">{errors[field.name]?.message}</Text> : null}
          </Stack>
        ))}
        <Stack spacing="sm">
          <Label htmlFor="message">남길 말</Label>
          <Textarea id="message" rows={3} {...register('message')} />
          {errors.message ? <Text size="sm" color="danger">{errors.message.message}</Text> : null}
        </Stack>
        <Stack spacing="sm">
          <Checkbox
            label="개인정보 수집에 동의합니다 (필수)"
            checked={watch('agreed')}
            onChange={(checked) => setValue('agreed', checked, { shouldValidate: true })}
          />
          <Text size="xs" color="muted">
            이름, 전화번호, 이메일, 사업자등록번호를 점주 확인과 계정 발급에만 씁니다. 처리하고 30일이 지나면 신청 내용을
            지웁니다. 동의하지 않으면 신청할 수 없습니다.
          </Text>
          {errors.agreed ? <Text size="sm" color="danger">{errors.agreed.message}</Text> : null}
        </Stack>
        <Button type="submit" variant="primary" size="lg" disabled={isSubmitting}>
          {isSubmitting ? '보내는 중…' : '신청하기'}
        </Button>
      </Stack>
    </form>
  );
}
