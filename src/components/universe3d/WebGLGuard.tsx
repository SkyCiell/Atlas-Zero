import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface Props {
  fallback?: ReactNode
  onSwitchTo2D?: () => void
  children: ReactNode
}

interface State {
  hasError: boolean
}

export class WebGLGuard extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully by fallback UI without crashing the route.
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-stage text-stage-ink p-8 text-center gap-4">
          <p className="font-serif text-[28px] leading-tight">3D view unavailable in this browser context.</p>
          <p className="text-[14px] text-stage-muted max-w-[42ch]">
            WebGL could not be initialized. You can explore the same synchronized seven-region brain map in 2D.
          </p>
          {this.props.onSwitchTo2D && (
            <button
              type="button"
              onClick={this.props.onSwitchTo2D}
              className="px-4 py-2 bg-oxide text-[#070B0E] font-display text-[13px] font-medium hover:bg-oxide-hover cursor-pointer"
            >
              Open 2D Neural Map
            </button>
          )}
        </div>
      )
    }
    return this.props.children
  }
}
