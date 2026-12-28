import type { AdminCategoryInput } from '@printi/shared';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FormField } from '@/components/common/FormField';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  archiveAdminCategory,
  createAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
  uploadAdminCategoryImage,
} from '@/services/admin-catalog.service';
import { notify } from '@/utils/notify';

const empty: AdminCategoryInput = {
  slug: '',
  nameFr: '',
  nameEn: '',
  descriptionFr: '',
  descriptionEn: '',
  sortOrder: 0,
  isVisible: true,
};

export function AdminCategoriesPage() {
  const { t } = useTranslation();
  const [form, setForm] = useState<AdminCategoryInput>(empty);
  const [editingId, setEditingId] = useState<string | null>(null);
  const categoriesQuery = useQuery({ queryKey: ['admin-categories'], queryFn: fetchAdminCategories });

  async function save() {
    try {
      if (editingId) {
        await updateAdminCategory(editingId, form);
      } else {
        await createAdminCategory(form);
      }
      notify.success(t('admin.catalog.saved'));
      setForm(empty);
      setEditingId(null);
      await categoriesQuery.refetch();
    } catch {
      notify.error(t('admin.catalog.saveError'));
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-navy text-3xl font-semibold">{t('admin.nav.categories')}</h1>
      <div className="grid gap-4 rounded-[12px] border bg-white p-4 md:grid-cols-2">
        <FormField id="catNameFr" label={t('admin.catalog.nameFr')}>
          <Input id="catNameFr" value={form.nameFr} onChange={(event) => setForm({ ...form, nameFr: event.target.value })} />
        </FormField>
        <FormField id="catNameEn" label={t('admin.catalog.nameEn')}>
          <Input id="catNameEn" value={form.nameEn} onChange={(event) => setForm({ ...form, nameEn: event.target.value })} />
        </FormField>
        <FormField id="catSlug" label="Slug">
          <Input id="catSlug" value={form.slug} onChange={(event) => setForm({ ...form, slug: event.target.value })} />
        </FormField>
        <FormField id="catSort" label={t('admin.catalog.sortOrder')}>
          <Input
            id="catSort"
            type="number"
            value={form.sortOrder ?? 0}
            onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })}
          />
        </FormField>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={form.isVisible ?? true}
            onCheckedChange={(checked) => setForm({ ...form, isVisible: checked === true })}
          />
          {t('admin.catalog.visible')}
        </label>
        <div className="flex gap-2">
          <Button onClick={save}>{t('admin.catalog.save')}</Button>
          {editingId ? (
            <Button
              variant="outline"
              onClick={() => {
                setEditingId(null);
                setForm(empty);
              }}
            >
              {t('admin.catalog.cancel')}
            </Button>
          ) : null}
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t('admin.catalog.nameFr')}</TableHead>
            <TableHead>Slug</TableHead>
            <TableHead>{t('admin.catalog.status')}</TableHead>
            <TableHead />
          </TableRow>
        </TableHeader>
        <TableBody>
          {(categoriesQuery.data ?? []).map((category) => (
            <TableRow key={category.id}>
              <TableCell>
                <div className="flex items-center gap-3">
                  {category.imageSrc ? <img src={category.imageSrc} alt="" className="h-10 w-10 rounded object-cover" /> : null}
                  {category.nameFr}
                </div>
              </TableCell>
              <TableCell>{category.slug}</TableCell>
              <TableCell>
                {category.isArchived
                  ? t('admin.catalog.archived')
                  : category.isVisible
                    ? t('admin.catalog.visible')
                    : t('admin.catalog.hidden')}
              </TableCell>
              <TableCell className="space-x-2 text-right">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingId(category.id);
                    setForm({
                      slug: category.slug,
                      nameFr: category.nameFr,
                      nameEn: category.nameEn,
                      descriptionFr: category.descriptionFr ?? '',
                      descriptionEn: category.descriptionEn ?? '',
                      sortOrder: category.sortOrder,
                      isVisible: category.isVisible,
                    });
                  }}
                >
                  {t('admin.catalog.edit')}
                </Button>
                <label className="inline-flex">
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="max-w-48"
                    onChange={async (event) => {
                      const file = event.target.files?.[0];
                      if (!file) return;
                      await uploadAdminCategoryImage(category.id, file);
                      notify.success(t('admin.catalog.imageAdded'));
                      await categoriesQuery.refetch();
                    }}
                  />
                </label>
                {!category.isArchived ? (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      try {
                        await archiveAdminCategory(category.id);
                        notify.success(t('admin.catalog.archivedOk'));
                        await categoriesQuery.refetch();
                      } catch {
                        notify.error(t('admin.catalog.categoryInUse'));
                      }
                    }}
                  >
                    {t('admin.catalog.archive')}
                  </Button>
                ) : null}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
