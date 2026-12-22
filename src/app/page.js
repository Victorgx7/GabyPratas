import products from "@/data/products.json";
import ShowcaseClient from "@/components/ShowcaseClient";

export default function HomePage() {
  return <ShowcaseClient products={products} />;
}
