import React, {useEffect, useRef, useState} from 'react';
import {Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import LinearGradient from 'react-native-linear-gradient';
import {Camera, FileText, ImagePlus, IndianRupee, MapPin, Tags, Type} from 'lucide-react-native';
import {useSavePackageMutation} from '../api/adminPackagesApi';
import {toApiError} from '../../../../api/apiError';
import type {PackageCategory, PickedImage} from '../../../catalog';
import {Button} from '../../../../shared/components/ui/Button';
import {PressableScale} from '../../../../shared/components/ui/PressableScale';
import {RemoteImage} from '../../../../shared/components/media/RemoteImage';
import type {RootScreenProps} from '../../../../navigation/navigation.types';
import {useTheme} from '../../../../theme/useTheme';
import {formatINR} from '../../../../shared/utils/format';
import {bumpImageRevision} from '../../../../shared/hooks/useImageRevision';
import {CATEGORY_LABEL} from '../../../catalog';
import {ActionBar, AdminHeader, Field, Pill, SectionCard, Segmented, useCardShadow} from '../../components/adminUi';
import {draftFrom, REGIONS, REGION_LABEL, toPickedImage, validateDraft, type DraftErrors, type PackageDraft} from '../utils/packageForm';

const CATEGORIES: readonly PackageCategory[] = ['affordable', 'luxury', 'coupleFriendly'];

export function AdminPackageEditorScreen({navigation, route}: RootScreenProps<'AdminPackageEditor'>) {
  const theme = useTheme();
  const shadow = useCardShadow();
  const existing = route.params?.pkg;
  const initial = useRef(draftFrom(existing)).current;
  const [draft, setDraft] = useState<PackageDraft>(initial);
  const [image, setImage] = useState<PickedImage | null>(null);
  const [errors, setErrors] = useState<DraftErrors>({});
  const [formError, setFormError] = useState<string>();
  const [save, {isLoading}] = useSavePackageMutation();
  const saved = useRef(false);
  const set = <K extends keyof PackageDraft>(key: K) => (value: PackageDraft[K]) => {
    setDraft(d => ({...d, [key]: value}));
    setErrors(e => (e[key] ? {...e, [key]: undefined} : e));
  };
  const dirty = !!image || JSON.stringify(draft) !== JSON.stringify(initial);

  // Ask before throwing away edits (back button, swipe or Cancel).
  useEffect(
    () =>
      navigation.addListener('beforeRemove', e => {
        if (saved.current || !dirty) return;
        e.preventDefault();
        Alert.alert('Discard changes?', 'Your edits will be lost.', [
          {text: 'Keep editing', style: 'cancel'},
          {text: 'Discard', style: 'destructive', onPress: () => navigation.dispatch(e.data.action)},
        ]);
      }),
    [navigation, dirty],
  );

  const pick = async () => {
    const res = await launchImageLibrary({mediaType: 'photo', selectionLimit: 1, quality: 0.8, maxWidth: 1600, maxHeight: 1600});
    if (res.didCancel) return;
    if (res.errorCode) {
      setErrors(e => ({...e, image: res.errorMessage ?? 'Could not open the photo library'}));
      return;
    }
    const asset = res.assets?.[0];
    if (!asset) return;
    const picked = toPickedImage(asset);
    if ('error' in picked) {
      setErrors(e => ({...e, image: picked.error}));
      return;
    }
    setImage(picked.image);
    setErrors(e => ({...e, image: undefined}));
  };

  const submit = async () => {
    setFormError(undefined);
    const {errors: found, input} = validateDraft(draft, {hasImage: !!image || !!existing});
    setErrors(found);
    if (!input) return;
    try {
      await save({id: existing?.id, body: input, image}).unwrap();
      saved.current = true;
      bumpImageRevision();
      navigation.goBack();
    } catch (err) {
      const e = toApiError(err);
      if (e) {
        setFormError(e.detail);
        if (e.fields) setErrors(prev => ({...prev, ...(e.fields as DraftErrors)}));
      } else {
        setFormError('Could not save the package. Check your connection and try again.');
      }
    }
  };

  const photoUri = image?.uri ?? (existing ? `/GetAwayGuru/admin/packages/${existing.id}/image` : undefined);
  const previewPrice = Number(draft.price);

  return (
    <KeyboardAvoidingView style={[styles.flex, {backgroundColor: theme.colors.background}]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AdminHeader title={existing ? 'Edit package' : 'New package'} subtitle={existing ? existing.name : 'Appears for travellers once saved'} back />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <PressableScale
          onPress={pick}
          accessibilityRole="button"
          accessibilityLabel={photoUri ? 'Change photo' : 'Add photo'}
          style={[styles.photo, shadow, {borderRadius: theme.radius.lg, backgroundColor: theme.colors.surface, borderColor: errors.image ? theme.colors.error : theme.colors.border, borderWidth: photoUri ? 0 : 1.5, borderStyle: 'dashed'}]}>
          {photoUri ? (
            <>
              <RemoteImage uri={photoUri} fallbackUri={image ? undefined : existing?.imageUrl} style={styles.photoFill} />
              <LinearGradient colors={['transparent', 'rgba(0,0,0,0.45)']} style={styles.photoFill} pointerEvents="none" />
              <View style={[styles.change, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.pill}]}>
                <Camera size={16} color={theme.colors.primary} />
                <Text style={[theme.type.label, {color: theme.colors.primary}]}>Change photo</Text>
              </View>
            </>
          ) : (
            <View style={styles.photoEmpty}>
              <View style={[styles.photoIcon, {backgroundColor: theme.colors.primarySoft}]}>
                <ImagePlus size={28} color={theme.colors.primary} />
              </View>
              <Text style={theme.type.heading}>Add a cover photo</Text>
              <Text style={theme.type.caption}>JPEG, PNG, WebP or GIF · up to 5 MB</Text>
            </View>
          )}
        </PressableScale>
        {errors.image ? (
          <Text style={[theme.type.caption, {color: theme.colors.error, marginTop: -6}]} accessibilityLiveRegion="polite">
            {errors.image}
          </Text>
        ) : null}

        <SectionCard icon={<Type size={18} color={theme.colors.primary} />} title="Basics" hint="What travellers see first">
          <Field label="Package name" value={draft.name} onChangeText={set('name')} maxLength={160} counter={160} placeholder="e.g. Goa Beach Escape" error={errors.name} />
          <Field label="Location" value={draft.location} onChangeText={set('location')} maxLength={100} placeholder="e.g. Goa" icon={<MapPin size={18} color={theme.colors.textSecondary} />} error={errors.location} />
        </SectionCard>

        <SectionCard icon={<FileText size={18} color={theme.colors.primary} />} title="About this trip">
          <Field
            label="Description"
            value={draft.description}
            onChangeText={set('description')}
            multiline
            maxLength={4000}
            counter={4000}
            textAlignVertical="top"
            placeholder="Highlights, inclusions and what makes it special"
            error={errors.description}
          />
        </SectionCard>

        <SectionCard icon={<IndianRupee size={18} color={theme.colors.primary} />} title="Pricing" hint="Per traveller, before any offers">
          <Field label="Price" value={draft.price} onChangeText={t => set('price')(t.replace(/[^0-9.]/g, ''))} keyboardType="decimal-pad" prefix="₹" placeholder="0" error={errors.price} />
        </SectionCard>

        <SectionCard icon={<Tags size={18} color={theme.colors.primary} />} title="Category & region" hint="Used for filters and mood chips">
          <Segmented options={CATEGORIES} value={draft.category} onChange={set('category')} labels={CATEGORY_LABEL} />
          <Segmented options={REGIONS} value={draft.region} onChange={set('region')} labels={REGION_LABEL} />
        </SectionCard>

        <Text style={[theme.type.label, styles.previewLabel]}>PREVIEW</Text>
        <View style={[styles.preview, shadow, {backgroundColor: theme.colors.surface, borderRadius: theme.radius.lg}]} accessibilityLabel="Preview of how travellers see this package">
          <View style={[styles.previewImage, {borderTopLeftRadius: theme.radius.lg, borderTopRightRadius: theme.radius.lg}]}>
            <RemoteImage uri={photoUri} fallbackUri={image ? undefined : existing?.imageUrl} style={styles.photoFill} />
            <View style={styles.previewTags}>
              <Pill label={CATEGORY_LABEL[draft.category]} />
            </View>
          </View>
          <View style={styles.previewBody}>
            <View style={styles.flex}>
              <Text style={theme.type.heading} numberOfLines={1}>
                {draft.name.trim() || 'Package name'}
              </Text>
              <Text style={theme.type.caption} numberOfLines={1}>
                {draft.location.trim() || 'Location'} · {REGION_LABEL[draft.region]}
              </Text>
            </View>
            <Text style={[theme.type.title, {color: theme.colors.primary}]}>{Number.isFinite(previewPrice) && previewPrice > 0 ? formatINR(previewPrice) : '₹ –'}</Text>
          </View>
        </View>

        {formError ? (
          <View style={[styles.errorBox, {backgroundColor: theme.colors.errorSoft, borderRadius: theme.radius.md}]} accessibilityLiveRegion="assertive">
            <Text style={[theme.type.bodyStrong, {color: theme.colors.error}]}>{formError}</Text>
          </View>
        ) : null}
      </ScrollView>
      <ActionBar>
        <Button label="Cancel" variant="ghost" onPress={() => navigation.goBack()} style={styles.flex} />
        <Button label={existing ? 'Save changes' : 'Add package'} onPress={submit} loading={isLoading} disabled={!dirty && !!existing} style={styles.save} />
      </ActionBar>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {flex: 1},
  save: {flex: 1.6},
  body: {padding: 16, gap: 16, paddingBottom: 28},
  photo: {height: 210, overflow: 'hidden'},
  photoFill: {...StyleSheet.absoluteFill as object},
  photoEmpty: {flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6},
  photoIcon: {width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 4},
  change: {position: 'absolute', right: 12, bottom: 12, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 9},
  previewLabel: {letterSpacing: 1, marginBottom: -6},
  preview: {},
  previewImage: {height: 130, overflow: 'hidden'},
  previewTags: {position: 'absolute', top: 10, left: 10},
  previewBody: {flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14},
  errorBox: {padding: 14},
});
