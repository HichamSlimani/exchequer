'use client';

import { Component, ReactNode } from 'react';
import { ErrorCard } from './Primitives';

interface Props {
  children: ReactNode;
  label?: string;
}

interface State {
  hasError: boolean;
}

// Per-section error boundary: a failure rendering one chain-reading section
// shows a recoverable error card while the rest of the broadsheet survives.
export class DataErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  reset = () => this.setState({ hasError: false });

  render() {
    if (this.state.hasError) {
      return (
        <ErrorCard
          message={
            this.props.label
              ? `${this.props.label} could not be rendered. The rest of the treasury is unaffected.`
              : 'This section could not be rendered. The rest of the treasury is unaffected.'
          }
          onRetry={this.reset}
        />
      );
    }
    return this.props.children;
  }
}
