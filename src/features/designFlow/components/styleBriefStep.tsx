import type { DesignCategory } from '../../../../shared/designCategory';
import {
  exteriorStyleCategories,
  exteriorStyleOptions,
} from '@/features/design-chat/exteriorStyleOptions';
import { useEffect, useState } from 'react';
import {
  Tabs,
  TabsList,
  TabsTab,
} from '@/components/animate-ui/components/base/tabs';
import { FadeTabsPanel, FadeTabsPanels } from '@/components/ui/fadeTabs';
import { Button } from '@/components/ui/button';
import { getDesignBrief } from '../designFlowSchema';
import { Textarea } from '@/components/ui/textarea';
import {
  styleCategories as interiorStyleCategories,
  styleOptions as interiorStyleOptions,
} from '@/features/design-chat/styleOptions';
import { CustomStyleLibrary } from '@/features/customStyles/components/customStyleLibrary';
import { presentCustomStyle } from '@/features/customStyles/stylePresentation';
import type { StyleSelection } from '@/features/customStyles/stylePresentation';

import { StyleOptionCard } from './styleOptionCard';

interface StyleBriefStepProps {
  category: DesignCategory;
  brief: string;
  selectedStyle: StyleSelection | null;
  onBriefChange: (brief: string) => void;
  onStyleChange: (style: StyleSelection | null) => void;
}

export function StyleBriefStep({
  category: designCategory,
  brief,
  selectedStyle,
  onBriefChange,
  onStyleChange,
}: StyleBriefStepProps) {
  const styleOptions =
    designCategory === 'exterior' ? exteriorStyleOptions : interiorStyleOptions;
  const styleCategories =
    designCategory === 'exterior'
      ? exteriorStyleCategories
      : interiorStyleCategories;
  const selectedCategory =
    selectedStyle?.source === 'custom'
      ? 'my-styles'
      : (selectedStyle?.category ?? styleCategories[0].id);
  const briefLength = getDesignBrief(selectedStyle, brief).length;
  const [activeTab, setActiveTab] = useState<string>(selectedCategory);

  useEffect(() => {
    setActiveTab(selectedCategory);
  }, [selectedCategory]);

  return (
    <div>
      <div className="mb-7 max-w-2xl">
        <div className="mb-2 flex items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary-text">
            Choose a direction
          </p>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary-text">
            {styleOptions.length} ideas
          </span>
        </div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          How should your new space feel?
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Choose a style or create one from an inspiration image. AI handles the
          colours, materials and lighting; add your specific changes below.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList
          aria-label="Design idea categories"
          className="grid h-auto w-full grid-cols-2 rounded-xl p-1 sm:w-fit sm:grid-cols-4"
        >
          {styleCategories.map((category) => (
            <TabsTab
              className="h-9 rounded-lg px-3 text-xs sm:min-w-32"
              key={category.id}
              value={category.id}
            >
              {category.label}
              <span className="text-[10px] font-normal opacity-60">
                {
                  styleOptions.filter((style) => style.category === category.id)
                    .length
                }
              </span>
            </TabsTab>
          ))}
          <TabsTab
            className="h-9 rounded-lg px-3 text-xs sm:min-w-32"
            value="my-styles"
          >
            My styles
          </TabsTab>
        </TabsList>
        <FadeTabsPanels className="mt-2">
          {styleCategories.map((category) => (
            <FadeTabsPanel key={category.id} value={category.id}>
              <p className="mb-3 text-xs text-muted-foreground">
                {category.description}
              </p>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
                {styleOptions
                  .filter((style) => style.category === category.id)
                  .map((style) => (
                    <StyleOptionCard
                      isSelected={
                        selectedStyle?.source === 'preset' &&
                        selectedStyle.id === style.id
                      }
                      key={style.id}
                      onSelect={() =>
                        onStyleChange({ ...style, source: 'preset' })
                      }
                      style={style}
                    />
                  ))}
              </div>
            </FadeTabsPanel>
          ))}
          <FadeTabsPanel value="my-styles">
            <CustomStyleLibrary
              compact
              category={designCategory}
              selectedId={
                selectedStyle?.source === 'custom'
                  ? selectedStyle.customStyleId
                  : undefined
              }
              onUse={(style) => onStyleChange(presentCustomStyle(style))}
            />
          </FadeTabsPanel>
        </FadeTabsPanels>
      </Tabs>

      <div className="mt-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-semibold" htmlFor="design-brief">
            {selectedStyle ? 'Your changes (optional)' : 'Your design brief'}
          </label>
          <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
            {selectedStyle
              ? `Starting from ${selectedStyle.name}`
              : 'Your own direction'}
          </span>
        </div>
        {selectedStyle && (
          <div className="mb-3 text-sm text-muted-foreground">
            <p className="whitespace-pre-wrap">{selectedStyle.prompt}</p>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onStyleChange(null)}
            >
              Clear style
            </Button>
          </div>
        )}
        <Textarea
          id="design-brief"
          className="min-h-36 rounded-xl border border-input bg-background p-4 text-sm leading-6 shadow-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15"
          maxLength={4000}
          aria-invalid={briefLength > 4000}
          aria-describedby={
            briefLength > 4000 ? 'design-brief-error' : undefined
          }
          onChange={(event) => onBriefChange(event.currentTarget.value)}
          placeholder={
            designCategory === 'exterior'
              ? 'For example: Refresh the garden, repave the driveway, add outdoor seating or place a car in the parking area…'
              : 'For example: Make the space feel brighter and calmer, add closed storage and keep the desk area practical…'
          }
          value={brief}
        />
        {briefLength > 4000 && (
          <p
            id="design-brief-error"
            role="alert"
            className="mt-2 text-sm text-destructive"
          >
            Shorten your notes or clear the style to keep the combined brief
            under 4,000 characters.
          </p>
        )}
      </div>
    </div>
  );
}
