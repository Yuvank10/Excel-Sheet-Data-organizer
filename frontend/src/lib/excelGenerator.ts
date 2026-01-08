import * as XLSX from 'xlsx';

export interface TableData {
  headers: string[];
  rows: string[][];
}

export function generateExcel(data: TableData, filename: string = 'data.xlsx') {
  const wb = XLSX.utils.book_new();
  const wsData = [data.headers, ...data.rows];
  const ws = XLSX.utils.aoa_to_sheet(wsData);

  const colWidths = data.headers.map((header, colIndex) => {
    const max = Math.max(
      header.length,
      ...data.rows.map(row => (row[colIndex] || '').toString().length)
    );
    return { wch: Math.min(Math.max(max + 2, 10), 50) };
  });
  ws['!cols'] = colWidths;

  XLSX.utils.book_append_sheet(wb, ws, 'Data');
  XLSX.writeFile(wb, filename);
}


