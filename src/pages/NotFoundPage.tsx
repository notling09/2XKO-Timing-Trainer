import { Link } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import ReturnButton from "../components/ReturnButton";

export default function NotFoundPage() {
  return (
    <AppLayout>
      <main className="page-wrap">
        <section className="panel">
          <p className="eyebrow">404</p>
          <h1>Page not found</h1>
          <p className="section-subtitle">
            The requested route does not exist. Return to the homepage and continue from there.
          </p>
          <Link className="primary-button" to="/">
            Back to homepage
          </Link>
        </section>
        <ReturnButton label="Back To Home" to="/" />
      </main>
    </AppLayout>
  );
}
