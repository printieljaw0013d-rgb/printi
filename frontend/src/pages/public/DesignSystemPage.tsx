import { ShoppingCart } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import logo from '@/assets/logo.jpg';
import { FormField } from '@/components/common/FormField';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { Price } from '@/components/common/Price';
import { QuantityStepper } from '@/components/common/QuantityStepper';
import { ProductCard } from '@/components/shop/ProductCard';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Textarea } from '@/components/ui/textarea';
import { notify } from '@/utils/notify';

const colors = [
  ['Navy', '#031D35'],
  ['Navy dark', '#00182D'],
  ['Orange', '#FF7900'],
  ['Orange hover', '#E96B00'],
  ['Surface', '#F8F9FA'],
  ['Ink', '#081B30'],
  ['Muted', '#64748B'],
  ['Success', '#16A34A'],
  ['Danger', '#DC2626'],
] as const;

export function DesignSystemPage() {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="bg-surface min-h-screen">
      <header className="bg-navy-dark text-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <img
              src={logo}
              alt="Printi_el_Jaw"
              className="h-12 w-12 rounded-full bg-white object-cover"
            />
            <div>
              <p className="font-semibold">{t('brand.name')}</p>
              <p className="text-orange text-xs tracking-[0.18em] uppercase">
                {t('design.kicker')}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" className="text-sm text-white/80 hover:text-white">
              {t('design.back')}
            </Link>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8">
        <section>
          <h1 className="text-navy text-3xl font-semibold">{t('design.title')}</h1>
          <p className="text-muted mt-2">{t('design.subtitle')}</p>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>{t('design.colors')}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {colors.map(([name, hex]) => (
              <div key={hex} className="border-border overflow-hidden rounded-[10px] border">
                <div className="h-16" style={{ background: hex }} />
                <div className="p-3">
                  <p className="text-navy text-sm font-medium">{name}</p>
                  <p className="text-muted text-xs">{hex}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('design.typography')}</CardTitle>
            <CardDescription>Poppins 400 / 500 / 600 / 700</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-navy text-3xl font-semibold">De l'idée à l'objet.</p>
            <p className="text-ink text-base">
              Impression 3D et objets NFC personnalisés en Tunisie.
            </p>
            <Price millimes={35000} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('design.buttons')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button>
              <ShoppingCart className="h-4 w-4" />
              {t('design.discover')}
            </Button>
            <Button variant="outline">{t('design.create')}</Button>
            <Button variant="secondary">{t('design.secondary')}</Button>
            <Button variant="ghost">{t('design.ghost')}</Button>
            <Button variant="danger">{t('design.danger')}</Button>
            <Button disabled>{t('design.disabled')}</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('design.forms')}</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <FormField id="company" label={t('design.company')}>
              <Input id="company" placeholder={t('design.companyPlaceholder')} />
            </FormField>
            <FormField id="sort" label={t('design.sort')}>
              <Select id="sort" defaultValue="popular">
                <option value="popular">{t('design.popular')}</option>
                <option value="price-asc">{t('design.priceAsc')}</option>
              </Select>
            </FormField>
            <FormField id="notes" label={t('design.notes')} hint={t('design.notesHint')}>
              <Textarea id="notes" placeholder={t('design.notesPlaceholder')} />
            </FormField>
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Checkbox id="stock" defaultChecked />
                <Label htmlFor="stock">{t('design.inStock')}</Label>
              </div>
              <QuantityStepper value={quantity} onChange={setQuantity} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('design.badges')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            <Badge>{t('design.bestseller')}</Badge>
            <Badge variant="success">{t('design.inStock')}</Badge>
            <Badge variant="navy">NFC</Badge>
            <Badge variant="muted">{t('design.new')}</Badge>
            <Badge variant="danger">{t('design.outOfStock')}</Badge>
          </CardContent>
        </Card>

        <section>
          <h2 className="text-navy mb-4 text-xl font-semibold">{t('design.productCard')}</h2>
          <div className="grid gap-4 md:grid-cols-3">
            <ProductCard
              name={t('design.sampleProduct')}
              description={t('design.sampleDescription')}
              priceMillimes={35000}
              imageSrc="/images/carte-nfc-personnalisee.jpg"
              imageAlt={t('design.sampleProduct')}
              badge={t('design.bestseller')}
              addLabel={t('design.add')}
              favoriteLabel={t('design.favorite')}
              onAdd={() => notify.success(t('design.added'))}
            />
            <Card className="p-4">
              <Skeleton className="h-44 w-full" />
              <Skeleton className="mt-4 h-5 w-2/3" />
              <Skeleton className="mt-2 h-4 w-full" />
              <Skeleton className="mt-4 h-9 w-24" />
            </Card>
          </div>
        </section>

        <Card>
          <CardHeader>
            <CardTitle>{t('design.table')}</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>SKU</TableHead>
                  <TableHead>{t('design.sampleProduct')}</TableHead>
                  <TableHead>{t('design.price')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>PJ-CARTE-NFC</TableCell>
                  <TableCell>{t('design.sampleProduct')}</TableCell>
                  <TableCell>
                    <Price millimes={35000} className="text-base" />
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>PJ-LUNE-3D</TableCell>
                  <TableCell>Lampe Lune 3D</TableCell>
                  <TableCell>
                    <Price millimes={25000} className="text-base" />
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('design.feedback')}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline">{t('design.openModal')}</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t('design.modalTitle')}</DialogTitle>
                  <DialogDescription>{t('design.modalBody')}</DialogDescription>
                </DialogHeader>
                <Button onClick={() => notify.success(t('design.toastSuccess'))}>
                  {t('design.confirm')}
                </Button>
              </DialogContent>
            </Dialog>
            <Button variant="secondary" onClick={() => notify.success(t('design.toastSuccess'))}>
              {t('design.toastSuccess')}
            </Button>
            <Button variant="danger" onClick={() => notify.error(t('design.toastError'))}>
              {t('design.toastError')}
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
