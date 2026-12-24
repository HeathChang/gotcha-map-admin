/** 따옴표, 칸 안의 쉼표와 줄바꿈을 처리하는 CSV 파서. 첫 줄은 제목으로 본다. */
export function parseCsv(text: string): Array<Record<string, string>> {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const source = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"' && source[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') quoted = false;
      else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && source[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  const [header = [], ...body] = rows;
  return body
    .filter((cells) => cells.some((c) => c.trim() !== ''))
    .map((cells) => Object.fromEntries(header.map((h, i) => [h.trim(), (cells[i] ?? '').trim()])));
}

/** 한글 윈도우 엑셀은 CSV 를 EUC-KR 로 저장한다. UTF-8 로 읽히지 않으면 EUC-KR 로 읽는다. */
export async function readCsvFile(file: File): Promise<Array<Record<string, string>>> {
  const buffer = await file.arrayBuffer();
  try {
    return parseCsv(new TextDecoder('utf-8', { fatal: true }).decode(buffer));
  } catch {
    return parseCsv(new TextDecoder('euc-kr').decode(buffer));
  }
}
