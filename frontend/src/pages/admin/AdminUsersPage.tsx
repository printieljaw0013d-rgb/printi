import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Select } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { fetchAdminUsers, updateAdminUserRoles } from '@/services/admin-services.service';
import { notify } from '@/utils/notify';

export function AdminUsersPage() {
  const { t } = useTranslation();
  const usersQuery = useQuery({ queryKey: ['admin-users'], queryFn: fetchAdminUsers });

  return (
    <div className="space-y-4">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.users')}</h1>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('admin.commerce.customer')}</TableHead>
            <TableHead>E-mail</TableHead>
            <TableHead>{t('auth.roles')}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {(usersQuery.data ?? []).map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                {user.firstName} {user.lastName}
              </TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>
                <Select
                  value={user.roles[0] ?? 'customer'}
                  onChange={async (event) => {
                    try {
                      await updateAdminUserRoles(user.id, [event.target.value]);
                      await usersQuery.refetch();
                      notify.success(t('admin.catalog.saved'));
                    } catch {
                      notify.error(t('admin.catalog.saveError'));
                    }
                  }}
                >
                  <option value="customer">customer</option>
                  <option value="employee">employee</option>
                  <option value="admin">admin</option>
                  <option value="super_admin">super_admin</option>
                </Select>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
