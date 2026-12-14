import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="page-hero" style={{ paddingBlock: 120, textAlign: 'center' }}>
      <div className="container" style={{ maxWidth: 620 }}>
        <span className="eyebrow">404 · Vault Not Found</span>
        <h1 className="display-xl" style={{ marginTop: 12 }}>
          This <em className="gold-italic">Chamber</em> Is Empty
        </h1>
        <p className="lead" style={{ margin: '14px auto 28px' }}>
          The ornament or page you are looking for does not exist at this path. Return to our
          Chennai flagship showcase.
        </p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Return to GRT Home</span>
        </Link>
      </div>
    </div>
  );
}
