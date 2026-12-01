import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitleFa?: string;
  fallbackTitleEn?: string;
  langMode?: 'bi' | 'fa' | 'en';
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    const msg = error instanceof Error ? error.message : String(error ?? 'Unknown error');
    return { hasError: true, errorMessage: msg };
  }

  componentDidCatch(error: unknown, info: React.ErrorInfo): void {
    console.error('ErrorBoundary caught UI/render exception:', error, info.componentStack);
  }

  private handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const isEn = this.props.langMode === 'en';
    const title = isEn
      ? this.props.fallbackTitleEn || 'View encountered a rendering error'
      : this.props.fallbackTitleFa || 'در نمایش این بخش خطای غیرمنتظره رخ داد';

    return (
      <div className="bg-white dark:bg-[#122333] border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 text-center space-y-4 my-4">
        <AlertTriangle className="w-8 h-8 text-rose-600 dark:text-rose-400 mx-auto" />
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-lg mx-auto" dir="ltr">
            {this.state.errorMessage || 'Unexpected rendering error'}
          </p>
        </div>
        <button
          type="button"
          onClick={this.handleReset}
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-teal-700 hover:bg-teal-800 text-white inline-flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{isEn ? 'Retry View' : 'تلاش مجدد'}</span>
        </button>
      </div>
    );
  }
}
