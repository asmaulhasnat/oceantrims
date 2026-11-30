import { redirect } from 'next/navigation';
import { requireUser, serverApi } from '../../../lib/server-api';
import type { SiteContentData } from '../../../lib/site-content';
import { hasPermission } from '../../../lib/rbac';
import { SiteContentEditor } from '../../../components/site-content-editor';

export default async function AdminContentPage() {
  const user = await requireUser();
  if (!hasPermission(user, 'content.manage')) redirect('/admin');
  const initialContent = await serverApi<SiteContentData>('admin/site-content');
  return <SiteContentEditor initialContent={initialContent} />;
}
