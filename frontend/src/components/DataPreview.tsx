import { useState } from 'react';
import { Download, RefreshCw, Edit2, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { TableData, generateExcel } from '@/lib/excelGenerator';

interface DataPreviewProps {
  data: TableData;
  explanation: string;
  assumptions: string[];
  onRegenerate: () => void;
  onReset: () => void;
  isRegenerating: boolean;
}

export function DataPreview({
  data,
  explanation,
  assumptions,
  onRegenerate,
  onReset,
  isRegenerating,
}: DataPreviewProps) {
  const [headers, setHeaders] = useState(data.headers);
  const [rows, setRows] = useState(data.rows);
  const [editingCell, setEditingCell] = useState<{ row: number | null; col: number | null }>({ row: null, col: null });
  const [editingHeader, setEditingHeader] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [downloaded, setDownloaded] = useState(false);

  const startEditingHeader = (index: number) => {
    setEditingHeader(index);
    setEditValue(headers[index]);
  };

  const saveHeaderEdit = () => {
    if (editingHeader !== null && editValue.trim()) {
      const newHeaders = [...headers];
      newHeaders[editingHeader] = editValue.trim();
      setHeaders(newHeaders);
    }
    setEditingHeader(null);
    setEditValue('');
  };

  const startEditingCell = (row: number, col: number) => {
    setEditingCell({ row, col });
    setEditValue(rows[row][col]);
  };

  const saveCellEdit = () => {
    if (editingCell.row !== null && editingCell.col !== null) {
      const newRows = [...rows];
      newRows[editingCell.row][editingCell.col] = editValue;
      setRows(newRows);
    }
    setEditingCell({ row: null, col: null });
    setEditValue('');
  };

  const handleDownload = () => {
    generateExcel({ headers, rows }, 'cleaned-data.xlsx');
    setDownloaded(true);
  };

  const handleProcessAnother = () => {
    onReset();
  };

  // Filter out Base64-related assumptions
  const filteredAssumptions = assumptions.filter(
    (assumption) => !assumption.toLowerCase().includes('base64') && !assumption.toLowerCase().includes('encoded')
  );

  return (
    <div className="space-y-6">
      {filteredAssumptions.length > 0 && (
        <div className="bg-warning/10 border border-warning/30 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-warning flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-warning-foreground mb-2">Assumptions made:</p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {filteredAssumptions.map((assumption, i) => (
                  <li key={i}>• {assumption}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Table preview */}
      <div className="border rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-secondary/50">
                {headers.map((header, index) => (
                  <TableHead key={index} className="font-semibold">
                    {editingHeader === index ? (
                      <div className="flex items-center gap-1">
                        <Input
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && saveHeaderEdit()}
                          onBlur={saveHeaderEdit}
                          className="h-7 text-sm"
                          autoFocus
                        />
                        <button onClick={saveHeaderEdit} className="p-1 hover:bg-primary/20 rounded">
                          <Check className="w-4 h-4 text-primary" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => startEditingHeader(index)}
                        className="flex items-center gap-2 hover:text-primary transition-colors group"
                      >
                        {header}
                        <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </button>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.slice(0, 10).map((row, rowIndex) => (
                <TableRow key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <TableCell
                      key={cellIndex}
                      className={cn(
                        'cursor-pointer group hover:bg-secondary/50 transition-colors',
                        cell === '' && 'text-muted-foreground italic'
                      )}
                      onClick={() => startEditingCell(rowIndex, cellIndex)}
                    >
                      {editingCell.row === rowIndex && editingCell.col === cellIndex ? (
                        <div className="flex items-center gap-1">
                          <Input
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && saveCellEdit()}
                            onBlur={saveCellEdit}
                            className="h-7 text-sm"
                            autoFocus
                          />
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <span>{cell || '(empty)'}</span>
                          <Edit2 className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {data.rows.length > 10 && (
          <div className="px-4 py-2 bg-secondary/30 text-sm text-muted-foreground text-center">
            Showing 10 of {data.rows.length} rows
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Button
          onClick={handleDownload}
          className="flex-1 h-12 text-base font-medium"
          size="lg"
        >
          <Download className="w-5 h-5 mr-2" />
          {downloaded ? 'Download Again' : 'Download Excel'}
        </Button>
        <Button
          onClick={onRegenerate}
          variant="outline"
          disabled={isRegenerating}
          className="h-12"
        >
          <RefreshCw className={cn("w-4 h-4 mr-2", isRegenerating && "animate-spin")} />
          Regenerate
        </Button>
      </div>

      {/* Process another */}
      {downloaded && (
        <div className="text-center pt-4">
          <Button variant="ghost" onClick={handleProcessAnother}>
            Process another file
          </Button>
        </div>
      )}
    </div>
  );
}
