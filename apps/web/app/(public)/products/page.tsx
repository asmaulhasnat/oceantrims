import { redirect } from 'next/navigation';

export default async function LegacyProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string }>;
}) {
  const { category } = await searchParams;
  redirect(category
    ? `/productscategory?category=${encodeURIComponent(category)}`
    : '/productscategory');
}
