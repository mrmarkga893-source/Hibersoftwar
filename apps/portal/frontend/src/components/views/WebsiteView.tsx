'use client';

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { badgeClass, buttonClass, cardClass, chipClass } from '@/lib/ui';
import type { ViewProps } from '@/lib/types';
import { useConfirm } from '@/hooks/useConfirm';
import { Icon } from '../Icon';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const twoGrid =
  'my-4 grid grid-cols-[repeat(auto-fit,minmax(300px,1fr))] gap-4';
const formClass =
  'my-4 grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] items-end gap-x-4';
const chipsRow = 'flex flex-wrap gap-[0.4rem]';

export function WebsiteView({ state, busy, run, toast }: ViewProps) {
  const { texts, media, features, customers, team } = state.data;
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [featureTitle, setFeatureTitle] = useState('');
  const [featureDescription, setFeatureDescription] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const { pending, ask } = useConfirm();

  const uploadImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast('Choose an image file');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast('Choose an image under 2 MB');
      if (fileRef.current) fileRef.current.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        toast('The image could not be read');
        return;
      }
      void run(
        () => portalApi.addMedia(file.name, dataUrl),
        'Image added as a draft',
      );
      if (fileRef.current) fileRef.current.value = '';
    };
    reader.onerror = () => {
      toast('The image could not be read');
      if (fileRef.current) fileRef.current.value = '';
    };
    reader.readAsDataURL(file);
  };

  const addFeature = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!featureTitle.trim() || !featureDescription.trim()) return;
    await run(
      () =>
        portalApi.addFeature(featureTitle.trim(), featureDescription.trim()),
      'Service added',
    );
    setFeatureTitle('');
    setFeatureDescription('');
  };

  const liveMedia = media.filter((item) => item.live).length;
  const liveFeatures = features.filter((item) => item.website).length;
  const liveCustomers = customers.filter((item) => item.website).length;
  const liveTeam = team.filter((item) => item.website).length;

  return (
    <>
      <h1 className="font-display text-[1.7rem] font-bold">Website content</h1>
      <p className="text-mute">
        Edit the words on the public site, add images and choose what is live.
      </p>

      <div className={twoGrid}>
        {texts.map((block) => {
          const value = drafts[block.id] ?? block.value;
          const dirty = value !== block.value;
          return (
            <div className={cardClass} key={block.id}>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={block.id} className="mt-0 font-bold">
                  {block.title}
                </label>
                {dirty ? <span className={badgeClass('w')}>Unsaved</span> : null}
              </div>
              <textarea
                id={block.id}
                rows={3}
                value={value}
                onChange={(event) =>
                  setDrafts((current) => ({
                    ...current,
                    [block.id]: event.target.value,
                  }))
                }
              />
              <div className="mt-[0.6rem] flex items-center justify-between gap-2">
                <small>{block.published}</small>
                <button
                  type="button"
                  className={buttonClass('primary')}
                  disabled={busy || value.trim() === '' || !dirty}
                  onClick={() =>
                    void run(
                      () => portalApi.publishText(block.id, value),
                      'Published to the website',
                    )
                  }
                >
                  <Icon name="send" />
                  Publish
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className={cardClass}>
        <h3>Images</h3>
        <input
          id="up"
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={uploadImage}
          className="sr-only"
        />
        <label
          htmlFor="up"
          className="mt-2 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-line bg-page px-4 py-6 text-center font-normal text-mute transition hover:border-brand hover:bg-tint hover:text-brand"
        >
          <span className="text-[1.6rem]">
            <Icon name="image" />
          </span>
          <b>Choose an image from your device</b>
          <small>PNG, JPG or WebP, up to 2 MB. New images start as a draft.</small>
        </label>
        <div className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-[0.8rem]">
          {media.map((item) => {
            const key = `m:${item.id}`;
            return (
              <figure
                key={item.id}
                className="rounded-xl border border-line p-[0.6rem]"
              >
                <div className="mb-[0.4rem] grid aspect-[4/3] place-items-center overflow-hidden rounded-lg bg-tint text-brand">
                  {item.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.src}
                      alt={item.name}
                      className="size-full object-cover"
                    />
                  ) : (
                    <Icon name="image" />
                  )}
                </div>
                <figcaption className="[overflow-wrap:anywhere]">
                  {item.name}{' '}
                  <span className={badgeClass(item.live ? 'o' : 'w')}>
                    {item.live ? 'Live' : 'Draft'}
                  </span>
                </figcaption>
                <div className="mt-[0.6rem] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    className={buttonClass('outline', { small: true })}
                    disabled={busy}
                    onClick={() =>
                      void run(
                        () => portalApi.toggleMedia(item.id),
                        item.live ? 'Image is a draft' : 'Image is live',
                      )
                    }
                  >
                    {item.live ? 'Unpublish' : 'Send to website'}
                  </button>
                  <button
                    type="button"
                    className={buttonClass('danger', { small: true })}
                    aria-label={`Remove ${item.name}`}
                    disabled={busy}
                    onClick={() =>
                      ask(key, () =>
                        void run(
                          () => portalApi.removeMedia(item.id),
                          'Removed',
                        ),
                      )
                    }
                  >
                    {pending === key ? 'Confirm' : <Icon name="trash-2" />}
                  </button>
                </div>
              </figure>
            );
          })}
        </div>
      </div>

      <div className={`${cardClass} mt-4`}>
        <h3>Live on the website now</h3>
        <div className="mt-3 grid grid-cols-2 gap-[0.8rem] min-[561px]:grid-cols-5">
          {[
            { label: 'Text blocks', value: texts.length },
            { label: 'Images', value: liveMedia },
            { label: 'Services', value: liveFeatures },
            { label: 'Customers', value: liveCustomers },
            { label: 'Team members', value: liveTeam },
          ].map((tile) => (
            <div
              key={tile.label}
              className="rounded-xl border border-line bg-page px-3 py-2"
            >
              <b className="block font-display text-[1.5rem] font-extrabold leading-[1.1] text-ink">
                {tile.value}
              </b>
              <small>{tile.label}</small>
            </div>
          ))}
        </div>
      </div>

      <div className={`${cardClass} mt-4`}>
        <h3>Services and features</h3>
        <form className={formClass} onSubmit={(event) => void addFeature(event)}>
          <div>
            <label htmlFor="ft" className="block">
              Name
            </label>
            <input
              id="ft"
              required
              value={featureTitle}
              onChange={(event) => setFeatureTitle(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="fd" className="block">
              Short description
            </label>
            <input
              id="fd"
              required
              value={featureDescription}
              onChange={(event) => setFeatureDescription(event.target.value)}
            />
          </div>
          <button
            type="submit"
            className={buttonClass('primary', { extra: 'mt-[0.7rem]' })}
            disabled={busy}
          >
            <Icon name="plus" />
            Add service
          </button>
        </form>
        {features.map((feature) => {
          const key = `f:${feature.id}`;
          return (
            <div
              className="flex w-full items-center gap-[0.7rem] border-b border-line py-[0.7rem] text-left"
              key={feature.id}
            >
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <b>{feature.title}</b>
                <small>{feature.description}</small>
              </span>
              <button
                type="button"
                className={chipClass(feature.website, 'shrink-0')}
                aria-pressed={feature.website}
                disabled={busy}
                onClick={() =>
                  void run(
                    () => portalApi.toggleFeature(feature.id),
                    feature.website
                      ? 'Hidden from the website'
                      : 'Shown on the website',
                  )
                }
              >
                {feature.website ? 'Shown' : 'Hidden'}
              </button>
              <button
                type="button"
                className={buttonClass('danger', { small: true })}
                aria-label={`Remove ${feature.title}`}
                disabled={busy}
                onClick={() =>
                  ask(key, () =>
                    void run(
                      () => portalApi.removeFeature(feature.id),
                      'Removed',
                    ),
                  )
                }
              >
                {pending === key ? 'Confirm' : <Icon name="trash-2" />}
              </button>
            </div>
          );
        })}
      </div>

      <div className={twoGrid}>
        <div className={cardClass}>
          <h3>Customers shown on the website</h3>
          <div className={chipsRow}>
            {customers.map((customer) => (
              <button
                key={customer.id}
                type="button"
                className={chipClass(customer.website)}
                aria-pressed={customer.website}
                disabled={busy}
                onClick={() =>
                  void run(
                    () => portalApi.toggleCustomerWebsite(customer.id),
                    customer.website
                      ? 'Hidden from the website'
                      : 'Shown on the website',
                  )
                }
              >
                {customer.name}
              </button>
            ))}
          </div>
        </div>
        <div className={cardClass}>
          <h3>Team shown on the website</h3>
          <div className={chipsRow}>
            {team.map((member) => (
              <button
                key={member.id}
                type="button"
                className={chipClass(member.website)}
                aria-pressed={member.website}
                disabled={busy}
                onClick={() =>
                  void run(
                    () => portalApi.toggleTeamWebsite(member.id),
                    member.website
                      ? 'Hidden from the website'
                      : 'Shown on the website',
                  )
                }
              >
                {member.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
