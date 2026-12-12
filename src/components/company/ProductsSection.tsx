import Link from "next/link";
import { products, ready } from "@/content/company";

/* Products (D-66): only things sold as products. Renders nothing until there are entries. */
export function ProductsSection() {
  if (!ready.products) return null;
  return (
    <section id="products" aria-labelledby="products-title" className="mt-8 scroll-mt-24 pt-8 md:mt-12 md:pt-12">
      <div className="grid-page gap-y-12">
        <div className="col-span-full lg:col-span-5">
          <p className="text-small font-medium text-cobalt">Products</p>
          <h2
            id="products-title"
            className="mt-4 font-display font-wide text-headline font-semibold lg:text-display"
          >
            A product you can make your own.
          </h2>
        </div>
        <ul className="col-span-full grid gap-y-12 lg:col-span-7">
          {products.map((p) => (
            <li key={p.name}>
              <h3 className="font-display text-title font-semibold">{p.name}</h3>
              <p className="mt-2 max-w-[var(--measure)] text-body text-ink-muted">{p.summary}</p>
              {p.href ? (
                <Link
                  href={p.href}
                  className="mt-3 inline-flex min-h-11 items-center border-b-2 border-orange text-body font-medium"
                >
                  {p.linkLabel ?? `Learn more about ${p.name}`}
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
