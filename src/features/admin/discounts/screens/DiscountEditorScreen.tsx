import React, {useEffect, useState} from 'react';
import {Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View} from 'react-native';
import {useAdminDiscountsQuery, useSaveDiscountMutation} from '../api/adminDiscountsApi';
import {errorMessage} from '../../../../api/apiError';
import {DISCOUNT_SCOPES, OCCASIONS, type DiscountInput, type DiscountScope, type Occasion} from '../../../offers';
import type {PackageCategory} from '../../../catalog';
import {Button} from '../../../../shared/components/ui/Button';
import {OCCASION_META} from '../../../offers';
import {AdminHeader} from '../../components/adminUi';
import {LoadingState} from '../../../../shared/components/feedback/StateViews';
import type {RootScreenProps} from '../../../../navigation/navigation.types';
import {useTheme} from '../../../../theme/useTheme';
import {CATEGORY_LABEL} from '../../../catalog';
import {Choice, Group, Input, NumberInput, ToggleRow, WindowPicker} from '../../components/FormBits';
import {TEMPLATES} from '../utils/discountTemplates';
import {summarize} from '../../../offers';

const OCCASION_LABELS = Object.fromEntries(OCCASIONS.map(o => [o, `${OCCASION_META[o].emoji} ${OCCASION_META[o].label}`])) as Record<Occasion, string>;
const SCOPE_LABELS: Record<DiscountScope, string> = {ALL: 'All packages', CATEGORY: 'Trip style', LOCATION: 'Destination', PACKAGE: 'One package'};
const CATEGORIES: PackageCategory[] = ['affordable', 'luxury', 'coupleFriendly'];

export function DiscountEditorScreen({route, navigation}: RootScreenProps<'DiscountEditor'>) {
  const editingId = route.params?.id;
  const theme = useTheme();
  const list = useAdminDiscountsQuery(undefined, {skip: !editingId});
  const [save, saveState] = useSaveDiscountMutation();
  const [form, setForm] = useState<DiscountInput>(TEMPLATES[route.params?.template ?? 'custom'].build());
  const [loaded, setLoaded] = useState(!editingId);

  useEffect(() => {
    if (!editingId || loaded || !list.data) return;
    const d = list.data.find(x => x.id === editingId);
    if (d) {
      const {id: _i, usedCount: _u, automatic: _a, updatedBy: _b, updatedAt: _t, version: _v, ...input} = d;
      setForm(input);
      setLoaded(true);
    }
  }, [editingId, loaded, list.data]);

  if (!loaded) return <LoadingState label="Loading offer" />;
  const set = <K extends keyof DiscountInput>(k: K, v: DiscountInput[K]) => setForm(f => ({...f, [k]: v}));
  const isCoupon = form.code !== null;

  const submit = async () => {
    if (!form.name.trim()) return Alert.alert('Name required', 'Give the offer a customer-facing name.');
    if (isCoupon && !/^[A-Za-z0-9]{3,32}$/.test(form.code ?? '')) return Alert.alert('Coupon code', 'Use 3–32 letters or digits.');
    if (!(form.value > 0)) return Alert.alert('Value', 'Enter a discount value.');
    const body: DiscountInput = {
      ...form,
      code: isCoupon ? form.code!.toUpperCase() : null,
      maxDiscount: form.type === 'PERCENT' ? form.maxDiscount : null,
      scopeValue: form.scope === 'ALL' ? null : form.scopeValue,
      perUserLimit: isCoupon ? form.perUserLimit : null,
    };
    try {
      await save({id: editingId, body}).unwrap();
      navigation.goBack();
    } catch (e) {
      Alert.alert('Could not save offer', errorMessage(e));
    }
  };

  return (
    <KeyboardAvoidingView style={[styles.flex, {backgroundColor: theme.colors.background}]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AdminHeader title={editingId ? 'Edit offer' : 'New offer'} subtitle={OCCASION_LABELS[form.occasion]} back />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <View style={[styles.summary, {backgroundColor: theme.colors.primarySoft, borderRadius: theme.radius.lg}]}>
          <Text style={theme.type.label}>Customers get</Text>
          <Text style={theme.type.heading}>{summarize(form)}</Text>
        </View>

        <Group title="Occasion">
          <Choice options={OCCASIONS} value={form.occasion} onChange={o => set('occasion', o)} labels={OCCASION_LABELS} />
        </Group>

        <Group title="Offer details">
          <Input label="Name" value={form.name} onChangeText={t => set('name', t)} maxLength={80} placeholder="Diwali dhamaka" />
          <Input label="Description" value={form.description ?? ''} onChangeText={t => set('description', t || null)} maxLength={200} />
          <ToggleRow
            label="Customers enter a coupon code"
            hint={isCoupon ? 'Validated at checkout' : 'Automatic sale: shown as a sale price on every matching package'}
            value={isCoupon}
            onChange={v => set('code', v ? form.code ?? '' : null)}
          />
          {isCoupon ? <Input label="Coupon code" value={form.code ?? ''} onChangeText={t => set('code', t.toUpperCase().replace(/[^A-Z0-9]/g, ''))} autoCapitalize="characters" maxLength={32} /> : null}
        </Group>

        <Group title="Discount">
          <Choice options={['PERCENT', 'FLAT'] as const} value={form.type} onChange={t => set('type', t)} labels={{PERCENT: '% off', FLAT: '₹ off'}} />
          <NumberInput label="Value" suffix={form.type === 'PERCENT' ? '%' : '₹'} value={form.value} onChange={v => set('value', v ?? 0)} />
          {form.type === 'PERCENT' ? <NumberInput label="Maximum discount" suffix="₹" value={form.maxDiscount} onChange={v => set('maxDiscount', v)} /> : null}
          <NumberInput label="Minimum order" suffix="₹" value={form.minOrderAmount} onChange={v => set('minOrderAmount', v)} />
        </Group>

        <Group title="Applies to">
          <Choice options={DISCOUNT_SCOPES} value={form.scope} onChange={s => setForm(f => ({...f, scope: s, scopeValue: null}))} labels={SCOPE_LABELS} />
          {form.scope === 'CATEGORY' ? (
            <Choice options={CATEGORIES} value={(form.scopeValue as PackageCategory) ?? 'affordable'} onChange={c => set('scopeValue', c)} labels={CATEGORY_LABEL} />
          ) : null}
          {form.scope === 'LOCATION' ? <Input label="Destination (exact location, e.g. Goa)" value={form.scopeValue ?? ''} onChangeText={t => set('scopeValue', t)} /> : null}
          {form.scope === 'PACKAGE' ? <Input label="Package id" value={form.scopeValue ?? ''} onChangeText={t => set('scopeValue', t.replace(/\D/g, ''))} keyboardType="number-pad" /> : null}
        </Group>

        <Group title="When" hint="Festive week, anniversary day or a 24-hour flash sale">
          <WindowPicker startsAt={form.startsAt} endsAt={form.endsAt} onChange={w => setForm(f => ({...f, ...w}))} />
        </Group>

        <Group title="Limits">
          <NumberInput label="Total redemptions" value={form.usageLimit} onChange={v => set('usageLimit', v == null ? null : Math.round(v))} />
          {isCoupon ? <NumberInput label="Uses per customer" value={form.perUserLimit} onChange={v => set('perUserLimit', v == null ? null : Math.round(v))} /> : null}
          <ToggleRow label="Active" hint="Switch off anytime from the offers list" value={form.active} onChange={v => set('active', v)} />
        </Group>

        <Button label={editingId ? 'Save offer' : 'Create offer'} onPress={submit} loading={saveState.isLoading} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  body: {padding: 16, gap: 14, paddingBottom: 48},
  summary: {padding: 16, gap: 4},
});
