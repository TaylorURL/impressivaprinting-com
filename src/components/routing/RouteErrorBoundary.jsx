import { Component } from 'react';
import { useLocation } from 'react-router-dom';
import Button from '@components/ui/Button.jsx';
import { PrintMarks } from '@components/ui/PrintMarks.jsx';
import { ROUTES } from '@constants/routes/RouteConstants.js';

/**
 * Shown when a page's chunk cannot load, so React does not blank the whole page.
 * Built only from code that is already loaded, since anything it fetched could fail too.
 * React still logs the error, so the reporter sees it.
 */
class RouteErrorCatcher extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
    this.retry = this.retry.bind(this);
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  // Going to another page is a new try, so the boundary resets when the location changes.
  componentDidUpdate(previous) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) {
      this.setState({ failed: false });
    }
  }

  retry() {
    window.location.reload();
  }

  render() {
    if (!this.state.failed) return this.props.children;

    return (
      <section className="mx-auto flex min-h-[70dvh] max-w-[1400px] flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
        <span className="kicker text-flare">Page Didn&apos;t Load</span>
        <h1 className="display mt-6 max-w-2xl text-4xl leading-[0.95] text-paper-100 sm:text-6xl">
          This Page Didn&apos;t Load
        </h1>
        <PrintMarks className="mt-4 h-2 w-40" />
        <p className="mt-6 max-w-md text-paper-100/55">
          Something went wrong fetching this page. Reloading usually sorts it out.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={this.retry} variant="flare" size="lg">
            Reload The Page
          </Button>
          <Button to={ROUTES.home} variant="outline" size="lg">
            Back Home
          </Button>
        </div>
      </section>
    );
  }
}

/** Gets the current location so it can reset on navigation. */
export default function RouteErrorBoundary({ children }) {
  const location = useLocation();
  return <RouteErrorCatcher resetKey={location.pathname}>{children}</RouteErrorCatcher>;
}
