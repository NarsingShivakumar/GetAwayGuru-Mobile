import React, {memo} from 'react';
import type {HomeSection, SectionType} from '../../../config/types';
import {CategoryChips} from './CategoryChips';
import {DestinationGrid} from './DestinationGrid';
import {HeroBanner} from './HeroBanner';
import {OfferStrip} from './OfferStrip';
import {PackageCarousel, StayCarousel} from './Carousels';
import {SectionShell} from './SectionShell';

type Renderer = React.ComponentType<{section: HomeSection}>;

/** Registry keyed by supported section type. Unknown types never reach here (validator drops them). */
const RENDERERS: Record<SectionType, Renderer> = {
  hero_banner: HeroBanner,
  category_chips: CategoryChips,
  destination_grid: DestinationGrid,
  package_carousel: PackageCarousel,
  stay_carousel: StayCarousel,
  offer_strip: OfferStrip,
};

/** Sections that draw their own full-bleed background. */
const SELF_STYLED: SectionType[] = ['hero_banner', 'offer_strip'];

export const SectionRenderer = memo(function SectionRendererView({section, index}: {section: HomeSection; index: number}) {
  const Cmp = RENDERERS[section.type];
  if (!Cmp) return null;
  if (section.type === 'hero_banner') return <Cmp section={section} />;
  return (
    <SectionShell section={section} index={index} padded={!SELF_STYLED.includes(section.type)}>
      <Cmp section={section} />
    </SectionShell>
  );
});
