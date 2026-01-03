
import React from 'react';
import { AppStep } from '../types';

interface StepIndicatorProps {
  currentStep: AppStep;
}

export const StepIndicator: React.FC<StepIndicatorProps> = ({ currentStep }) => {
  const steps = [
    { id: 'upload', label: 'Upload' },
    { id: 'processing', label: 'AI Magic' },
    { id: 'result', label: 'Download' },
  ];

  return (
    <div className="flex items-center justify-center space-x-4 mb-8">
      {steps.map((step, idx) => {
        const isActive = currentStep === step.id;
        const isCompleted = steps.findIndex(s => s.id === currentStep) > idx;

        return (
          <React.Fragment key={step.id}>
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                isActive ? 'bg-black text-white ring-4 ring-slate-100' : 
                isCompleted ? 'bg-green-500 text-white' : 'bg-slate-200 text-slate-400'
              }`}>
                {isCompleted ? '✓' : idx + 1}
              </div>
              <span className={`text-xs mt-2 font-medium ${isActive ? 'text-black' : 'text-slate-400'}`}>
                {step.label}
              </span>
            </div>
            {idx < steps.length - 1 && (
              <div className={`h-[2px] w-12 mb-4 ${isCompleted ? 'bg-green-500' : 'bg-slate-200'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
};
