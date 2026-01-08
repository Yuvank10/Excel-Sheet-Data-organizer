import { useEffect, useState } from 'react';
import { FileSpreadsheet, Brain, Table, Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = [
  { icon: FileSpreadsheet, label: 'Reading your data...' },
  { icon: Brain, label: 'Detecting structure...' },
  { icon: Table, label: 'Organizing into columns...' },
  { icon: Check, label: 'Generating preview...' },
];

interface ProcessingStatusProps {
  isComplete: boolean;
}

export function ProcessingStatus({ isComplete }: ProcessingStatusProps) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (isComplete) {
      setCurrentStep(STEPS.length - 1);
      return;
    }

    const interval = setInterval(() => {
      setCurrentStep((prev) => (prev < STEPS.length - 2 ? prev + 1 : prev));
    }, 1500);

    return () => clearInterval(interval);
  }, [isComplete]);

  return (
    <div className="py-12">
      <div className="max-w-sm mx-auto space-y-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const isActive = index === currentStep;
          const isCompleted = index < currentStep || isComplete;

          return (
            <div
              key={index}
              className={cn(
                "flex items-center gap-3 p-3 rounded-lg transition-all duration-300",
                isActive && "bg-accent",
                isCompleted && "opacity-70"
              )}
            >
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                  isActive && "bg-primary text-primary-foreground animate-pulse-subtle",
                  isCompleted && "bg-primary/20 text-primary",
                  !isActive && !isCompleted && "bg-secondary text-muted-foreground"
                )}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span
                className={cn(
                  "font-medium transition-colors",
                  isActive && "text-foreground",
                  !isActive && "text-muted-foreground"
                )}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
