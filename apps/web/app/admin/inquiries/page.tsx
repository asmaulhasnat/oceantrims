import { redirect } from 'next/navigation';
import { requireUser, serverApi } from '../../../lib/server-api';
import { hasPermission } from '../../../lib/rbac';
import { InquiryManager, type InquiryRow } from '../../../components/inquiry-manager';

export default async function AdminInquiriesPage() {
  const user = await requireUser();
  if (!hasPermission(user, 'inquiries.read')) redirect('/admin');
  const inquiries = await serverApi<InquiryRow[]>('admin/inquiries');
  return <InquiryManager initialInquiries={inquiries} />;
}
