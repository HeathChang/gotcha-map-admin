'use client';

import { useState, type ChangeEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Modal, Spinner, Stack, Text, useToast } from 'null_ong2-design-system';
import { bulkImport } from '@/api/admin/community.api';
import { AdminApiError } from '@/lib/axios/adminAxios';
import { readCsvFile } from '@/lib/csv';
import type { BulkImportTarget } from '@/types/community.types';
import { BULK_IMPORT_CONFIG, toImportRows } from './bulkImport.config';

const STATUS_LABEL = { new: '새로 등록', duplicate: '이미 있음', error: '오류' } as const;

/** 표 파일로 여러 건 등록. 파일을 고르면 먼저 결과만 보여 주고, 버튼을 눌러야 저장한다. */
export function BulkImportButton({ target }: { target: BulkImportTarget }) {
  const config = BULK_IMPORT_CONFIG[target];
  const toast = useToast();
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);
  const [rows, setRows] = useState<Array<Record<string, string>>>([]);
  const [skipped, setSkipped] = useState(0);
  const [fileError, setFileError] = useState<string | null>(null);

  const preview = useMutation({ mutationFn: (data: Array<Record<string, string>>) => bulkImport(target, data, true) });
  const save = useMutation({
    mutationFn: () => bulkImport(target, rows, false),
    onSuccess: (result) => {
      toast.success(`${config.noun} ${result.newCount}건을 등록했습니다.`);
      queryClient.invalidateQueries({ queryKey: ['admin', target] });
      close();
    },
  });

  function close() {
    setIsOpen(false);
    setRows([]);
    setSkipped(0);
    setFileError(null);
    preview.reset();
    save.reset();
  }

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // 같은 파일을 고쳐서 다시 고를 수 있게 비운다.
    event.target.value = '';
    if (!file) return;
    preview.reset();
    save.reset();
    setFileError(null);
    try {
      const converted = toImportRows(target, await readCsvFile(file));
      setRows(converted.rows);
      setSkipped(converted.skipped);
      if (converted.missingColumns.length > 0) {
        setFileError(`필요한 칸이 없습니다: ${converted.missingColumns.join(', ')}`);
        return;
      }
      if (converted.rows.length === 0) {
        setFileError('등록할 줄이 없습니다.');
        return;
      }
      preview.mutate(converted.rows);
    } catch {
      setFileError('파일을 읽지 못했습니다. CSV 파일인지 확인해주세요.');
    }
  };

  const error = preview.error ?? save.error;
  const result = preview.data;
  const problems = result?.results.filter((r) => r.status !== 'new') ?? [];

  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        한꺼번에 등록
      </Button>
      <Modal isOpen={isOpen} onClose={close} title={`${config.noun} 한꺼번에 등록`} size="lg">
        <Stack spacing="lg">
          <Text size="sm" color="muted">
            {config.help}
          </Text>
          <input type="file" accept=".csv,text/csv" onChange={handleFile} aria-label="CSV 파일 고르기" className="text-sm" />
          {fileError ? <Alert variant="danger" title="파일을 확인해주세요">{fileError}</Alert> : null}
          {error ? (
            <Alert variant="danger" title="등록하지 못했습니다">
              {error instanceof AdminApiError ? error.message : '잠시 후 다시 시도해주세요.'}
            </Alert>
          ) : null}
          {preview.isPending ? <Spinner size="md" label="파일 확인 중" /> : null}
          {result ? (
            <Stack spacing="sm">
              <Text size="sm" weight="medium">
                새로 등록 {result.newCount}건, 이미 있음 {result.duplicateCount}건, 오류 {result.errorCount}건
                {skipped > 0 ? `, 확인 칸이 X라서 제외 ${skipped}건` : ''}
              </Text>
              {problems.length > 0 ? (
                <div className="max-h-60 overflow-y-auto rounded-md border border-admin-border">
                  <table className="w-full text-left text-sm">
                    <tbody>
                      {problems.map((r) => (
                        <tr key={r.row} className="border-b border-admin-border last:border-b-0">
                          <td className="w-24 px-3 py-2 text-gray-500">{STATUS_LABEL[r.status]}</td>
                          <td className="px-3 py-2">{r.name || `${r.row}번째 줄`}</td>
                          <td className="px-3 py-2 text-gray-600">{r.message}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </Stack>
          ) : null}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={close} disabled={save.isPending}>
              닫기
            </Button>
            <Button
              variant="primary"
              disabled={!result || result.newCount === 0 || save.isPending}
              onClick={() => save.mutate()}
            >
              {save.isPending ? '등록 중…' : `${result?.newCount ?? 0}건 등록`}
            </Button>
          </div>
        </Stack>
      </Modal>
    </>
  );
}
