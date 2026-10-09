import { Button } from "@/components/ui/button";
import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

/**
 * Without one of these, a single render-time exception anywhere below <App />
 * unmounts the whole tree and leaves a blank page with no way out but a manual
 * reload -- and nothing in the UI to say what happened.
 *
 * Still a class component: there is no hook equivalent of
 * getDerivedStateFromError.
 */
class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Lỗi không bắt được trong UI", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <h1 className="text-xl font-semibold">Đã xảy ra lỗi</h1>
        <p className="text-muted-foreground max-w-md text-sm">
          Giao diện gặp sự cố ngoài dự kiến. Tải lại trang thường là đủ; nếu vẫn
          lặp lại, hãy báo lại kèm thao tác bạn vừa làm.
        </p>
        {/* Deliberately a reload rather than clearing the error state: the store
            may be mid-way through whatever broke, and re-rendering the same
            tree would most likely throw again. */}
        <Button onClick={() => globalThis.location.reload()}>Tải lại</Button>
      </div>
    );
  }
}

export default ErrorBoundary;
