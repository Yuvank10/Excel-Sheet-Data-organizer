import { useCallback, useState } from 'react';
import { Upload, FileText, Image, File, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  onSubmit: (data: { type: 'text' | 'file'; content: string; filename?: string; mimeType?: string }) => void;
  isProcessing: boolean;
  canProcess: boolean;
  remaining: number;
}

const ACCEPTED_TYPES = {
  'text/plain': ['.txt'],
  'application/pdf': ['.pdf'],
  'image/png': ['.png'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/webp': ['.webp'],
};

export function FileUpload({ onSubmit, isProcessing, canProcess, remaining }: FileUploadProps) {
  const [text, setText] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [filePreview, setFilePreview] = useState<string | null>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile) {
      handleFileSelect(droppedFile);
    }
  }, []);

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setText('');

    // Create preview for images
    if (selectedFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => setFilePreview(e.target?.result as string);
      reader.readAsDataURL(selectedFile);
    } else {
      setFilePreview(null);
    }
  };

  const clearFile = () => {
    setFile(null);
    setFilePreview(null);
  };

  const handleSubmit = async () => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = (e.target?.result as string).split(',')[1];
        onSubmit({
          type: 'file',
          content: base64,
          filename: file.name,
          mimeType: file.type,
        });
      };
      reader.readAsDataURL(file);
    } else if (text.trim()) {
      onSubmit({ type: 'text', content: text.trim() });
    }
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return Image;
    if (type === 'application/pdf') return FileText;
    return File;
  };

  const hasContent = file || text.trim();

  return (
    <div className="space-y-6">
      {/* Usage indicator */}
      <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent text-accent-foreground">
          ✨ Unlimited conversions
        </span>
      </div>

      {/* File drop zone */}
      {!file && (
        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "border-2 border-dashed rounded-lg p-8 text-center transition-all cursor-pointer",
            isDragging ? "border-primary bg-accent" : "border-border hover:border-primary/50",
          )}
          onClick={() => document.getElementById('file-input')?.click()}
        >
          <input
            id="file-input"
            type="file"
            className="hidden"
            accept={Object.entries(ACCEPTED_TYPES).flatMap(([, exts]) => exts).join(',')}
            onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
          />
          <Upload className="w-10 h-10 mx-auto mb-3 text-muted-foreground" />
          <p className="text-foreground font-medium mb-1">
            Drop your file here or click to upload
          </p>
          <p className="text-sm text-muted-foreground">
            Supports: PDF, Images (PNG, JPG, WebP), Text files
          </p>
        </div>
      )}

      {/* File preview */}
      {file && (
        <div className="relative border rounded-lg p-4 bg-card">
          <button
            onClick={clearFile}
            className="absolute top-2 right-2 p-1 rounded-full hover:bg-secondary transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-3">
            {filePreview ? (
              <img src={filePreview} alt="Preview" className="w-16 h-16 object-cover rounded" />
            ) : (
              <div className="w-16 h-16 bg-secondary rounded flex items-center justify-center">
                {(() => { const Icon = getFileIcon(file.type); return <Icon className="w-8 h-8 text-muted-foreground" />; })()}
              </div>
            )}
            <div>
              <p className="font-medium text-foreground">{file.name}</p>
              <p className="text-sm text-muted-foreground">
                {(file.size / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Divider */}
      {!file && (
        <div className="flex items-center gap-4">
          <div className="flex-1 h-px bg-border" />
          <span className="text-sm text-muted-foreground">or paste your text</span>
          <div className="flex-1 h-px bg-border" />
        </div>
      )}

      {/* Text input */}
      {!file && (
        <Textarea
          placeholder="Paste your messy data here... 

Example:
John Doe, jan 15, NYC, 250 units
Mary Smith - 2024/02/20 - Los Angeles - 180
bob jones | march 5th | chicago | 320 items"
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="min-h-[200px] resize-none text-sm"
        />
      )}

      {/* Submit button */}
      <Button
        onClick={handleSubmit}
        disabled={!hasContent || isProcessing || !canProcess}
        className="w-full h-12 text-base font-medium"
        size="lg"
      >
        {isProcessing ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
            Processing...
          </span>
        ) : (
          'Convert to Excel'
        )}
      </Button>
    </div>
  );
}
