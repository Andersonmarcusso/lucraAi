import UserDetailClient from '@/components/admin/user-detail-client';

// This function is required for static export of dynamic routes.
// We return an empty array because we don't want to pre-render any specific user pages at build time.
// They will be rendered on the client-side.
export async function generateStaticParams() {
  return [];
}

// This is now a Server Component that simply passes params to the Client Component.
export default function UserDetailPage({ params }: { params: { id: string } }) {
  // The logic for fetching and displaying user data is now in UserDetailClient.
  return <UserDetailClient params={params} />;
}
