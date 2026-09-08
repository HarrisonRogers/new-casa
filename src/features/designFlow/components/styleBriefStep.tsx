import { useEffect, useState } from 'react';
import {
  Tabs,
  TabsList,
  TabsPanel,
  TabsPanels,
  TabsTab,
} from '@/components/animate-ui/components/base/tabs';
import { Textarea } from '@/components/ui/textarea';
import {
  styleCategories,
  styleOptions,
} from '@/features/design-chat/styleOptions';
import { CustomStyleLibrary } from '@/features/customStyles/components/customStyleLibrary';
import { presentCustomStyle } from '@/features/customStyles/stylePresentation';
import type { StyleSelection } from '@/features/customStyles/stylePresentation';

import { StyleOptionCard } from './styleOptionCard';

interface StyleBriefStepProps {
  brief: string;
  styleName?: string;
  selectedStyleKey?: string;
  onBriefChange: (brief: string) => void;
  onStyleChange: (style: StyleSelection) => void;
}

export function StyleBriefStep({
  brief,
  styleName,
  selectedStyleKey,
  onBriefChange,
  onStyleChange,
}: StyleBriefStepProps) {
  const selectedCategory = selectedStyleKey?.startsWith('custom:')
    ? 'my-styles'
    : (styleOptions.find((style) => `preset:${style.id}` === selectedStyleKey)
        ?.category ?? styleCategories[0].id);
  const [activeTab, setActiveTab] = useState<string>(selectedCategory);

  useEffect(() => {
    setActiveTab(selectedCategory);
  }, [selectedCategory]);

  return (
    <div>
      <div className="mb-7 max-w-2xl">
        <div className="mb-2 flex items-center gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Choose a direction
          </p>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
            {styleOptions.length} ideas
          </span>
        </div>
        <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          How should your new room feel?
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Choose a style or create one from an inspiration image. AI handles the
          colours, materials and lighting; add any room-specific needs below.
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
        <TabsPanels className="mt-2">
          {styleCategories.map((category) => (
            <TabsPanel key={category.id} value={category.id}>
              <p className="mb-3 text-xs text-muted-foreground">
                {category.description}
              </p>
              <div className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
                {styleOptions
                  .filter((style) => style.category === category.id)
                  .map((style) => (
                    <StyleOptionCard
                      isSelected={selectedStyleKey === `preset:${style.id}`}
                      key={style.id}
                      onSelect={() =>
                        onStyleChange({ ...style, source: 'preset' })
                      }
                      style={style}
                    />
                  ))}
              </div>
            </TabsPanel>
          ))}
          <TabsPanel value="my-styles">
            <CustomStyleLibrary
              compact
              selectedId={
                selectedStyleKey?.startsWith('custom:')
                  ? selectedStyleKey.slice(7)
                  : undefined
              }
              onUse={(style) => onStyleChange(presentCustomStyle(style))}
            />
          </TabsPanel>
        </TabsPanels>
      </Tabs>

      <div className="mt-5 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-semibold" htmlFor="design-brief">
            Your design brief
          </label>
          <span className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-medium text-muted-foreground">
            {styleName ? `Starting from ${styleName}` : 'Your own direction'}
          </span>
        </div>
        <Textarea
          id="design-brief"
          className="min-h-36 rounded-xl border border-input bg-background p-4 text-sm leading-6 shadow-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/15"
          maxLength={4000}
          onChange={(event) => onBriefChange(event.currentTarget.value)}
          placeholder="For example: Make the room feel brighter and calmer, add more closed storage, and keep the desk area practical for studying…"
          value={brief}
        />
      </div>
    </div>
  );
}
