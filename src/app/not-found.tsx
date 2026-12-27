import Link from "next/link";

export default function NotFound() {
  return (
    <section className="py-20">
      <div className="container-x max-w-xl text-center">
        <p className="eyebrow">404</p>
        <h1 className="h-section mt-2">Page Not Found</h1>
        <p className="lead mt-3">
          The product or design link you opened may have moved or been archived.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link href="/" className="btn btn-dark">
            Go to Homepage
          </Link>
          <Link href="/products" className="btn btn-outline">
            Browse Products
          </Link>
          <Link href="/design" className="btn btn-primary">
            Design Your Tape
          </Link>
        </div>
      </div>
    </section>
  );
}
