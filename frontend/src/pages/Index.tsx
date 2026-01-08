import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileSpreadsheet } from 'lucide-react';
import { FileUpload } from '@/components/FileUpload';
import { ProcessingStatus } from '@/components/ProcessingStatus';
import { DataPreview } from '@/components/DataPreview';
import { useUsageLimit } from '@/hooks/useUsageLimit';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { TableData } from '@/lib/excelGenerator';

interface ProcessedResult {
  headers: string[];
  rows: string[][];
  explanation: string;
  assumptions: string[];
}

type AppState = 'input' | 'processing' | 'preview';

const Index = () => {
  const navigate = useNavigate();
  const [state, setState] = useState<AppState>('input');
  const [result, setResult] = useState<ProcessedResult | null>(null);
  const [lastInput, setLastInput] = useState<{ type: 'text' | 'file'; content: string; filename?: string; mimeType?: string } | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  
  const { remaining, canProcess, incrementUsage, dailyLimit } = useUsageLimit();
  const { toast } = useToast();

  const handleLogoClick = () => {
    navigate('/');
    setState('input');
    setResult(null);
    setLastInput(null);
  };

  const processData = async (input: { type: 'text' | 'file'; content: string; filename?: string; mimeType?: string }) => {
    setState('processing');
    setLastInput(input);

    try {
      const { data, error } = await supabase.functions.invoke('process-data', {
        body: input,
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      incrementUsage();
      setResult(data);
      setState('preview');
    } catch (error) {
      console.error('Processing error:', error);
      toast({
        title: 'Processing failed',
        description: error instanceof Error ? error.message : 'Something went wrong',
        variant: 'destructive',
      });
      setState('input');
    }
  };

  const handleRegenerate = async () => {
    if (!lastInput || !canProcess) return;
    setIsRegenerating(true);
    await processData(lastInput);
    setIsRegenerating(false);
  };

  const handleReset = () => {
    setState('input');
    setResult(null);
    setLastInput(null);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {state !== 'processing' && (
        <header className="bg-card">
          <div className="container max-w-4xl mx-auto px-4 py-4">
            <button
              onClick={handleLogoClick}
              className="flex items-center gap-3 hover:opacity-80 transition-opacity"
            >
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="text-left">
                <h1 className="font-semibold text-foreground">Messy Data Interpreter</h1>
                <p className="text-sm text-muted-foreground">Turn chaos into clean Excel files</p>
              </div>
            </button>
          </div>
        </header>
      )}

      <main className={state === 'processing' ? 'flex-1 w-full flex items-center justify-center' : 'container max-w-4xl mx-auto px-4 py-8'}>
        {state === 'input' && (
          <div className="space-y-8">
            {/* Hero */}
            <div className="text-center space-y-3">
              <h2 className="text-3xl font-bold text-foreground text-balance">
                Upload messy data, get clean Excel
              </h2>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto text-balance">
                Paste text, upload images of handwritten notes, or drop PDFs. 
                Our AI understands the mess and creates organized spreadsheets.
              </p>
            </div>

            {/* Upload area */}
            <div className="max-w-2xl mx-auto">
              <FileUpload
                onSubmit={processData}
                isProcessing={false}
                canProcess={canProcess}
                remaining={remaining}
              />
            </div>

            {/* Features */}
            <div className="grid sm:grid-cols-3 gap-4 max-w-2xl mx-auto pt-8">
              <div className="text-center p-4">
                <div className="text-2xl mb-2">📝</div>
                <h3 className="font-medium text-foreground">Any Format</h3>
                <p className="text-sm text-muted-foreground">Text, PDFs, images, even handwritten notes</p>
              </div>
              <div className="text-center p-4">
                <div className="text-2xl mb-2">🧠</div>
                <h3 className="font-medium text-foreground">Smart AI</h3>
                <p className="text-sm text-muted-foreground">Understands meaning, not just text</p>
              </div>
              <div className="text-center p-4">
                <div className="text-2xl mb-2">📊</div>
                <h3 className="font-medium text-foreground">Clean Excel</h3>
                <p className="text-sm text-muted-foreground">Formatted tables ready to use</p>
              </div>
            </div>
          </div>
        )}

        {state === 'processing' && (
          <ProcessingStatus isComplete={false} />
        )}

        {state === 'preview' && result && (
          <DataPreview
            data={{ headers: result.headers, rows: result.rows }}
            explanation={result.explanation}
            assumptions={result.assumptions}
            onRegenerate={handleRegenerate}
            onReset={handleReset}
            isRegenerating={isRegenerating}
          />
        )}
      </main>

      {state !== 'processing' && (
        <footer className="mt-auto">
          <div className="container max-w-4xl mx-auto px-4 py-4 text-center text-sm text-muted-foreground">
          </div>
        </footer>
      )}
    </div>
  );
};

export default Index;
