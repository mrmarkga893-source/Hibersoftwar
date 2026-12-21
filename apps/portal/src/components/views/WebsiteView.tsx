'use client';

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { plural } from '@/lib/portal';
import type { ViewProps } from '@/lib/types';
import { useConfirm } from '@/hooks/useConfirm';
import { Icon } from '../Icon';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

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

  const publishedCount = texts.length;
  const liveMedia = media.filter((item) => item.live).length;
  const liveFeatures = features.filter((item) => item.website).length;
  const liveCustomers = customers.filter((item) => item.website).length;
  const liveTeam = team.filter((item) => item.website).length;

  return (
    <>
      <h1>Website content</h1>
      <p className="m">
        Edit the words on the public site, add images and choose what is live.
      </p>

      <div className="two">
        {texts.map((block) => {
          const value = drafts[block.id] ?? block.value;
          return (
            <div className="card" key={block.id}>
              <label htmlFor={block.id} style={{ marginTop: 0 }}>
                {block.title}
              </label>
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
              <div className="ft">
                <small>{block.published}</small>
                <button
                  type="button"
                  className="btn"
                  disabled={busy || value.trim() === ''}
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

      <div className="card">
        <h3>Images</h3>
        <label htmlFor="up">Add an image from your device</label>
        <input
          id="up"
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={uploadImage}
        />
        <div className="mg">
          {media.map((item) => {
            const key = `m:${item.id}`;
            return (
              <figure key={item.id}>
                <div className="mt">
                  {item.src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.src} alt={item.name} />
                  ) : (
                    <Icon name="image" />
                  )}
                </div>
                <figcaption>
                  {item.name}{' '}
                  <span className={`bd ${item.live ? 'o' : 'w'}`}>
                    {item.live ? 'Live' : 'Draft'}
                  </span>
                </figcaption>
                <div className="ft">
                  <button
                    type="button"
                    className="btn o"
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
                    className="btn d"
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

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Live on the website now</h3>
        <p className="m">
          {plural(publishedCount, 'text block')},{' '}
          {plural(liveMedia, 'image')}, {plural(liveFeatures, 'service')},{' '}
          {plural(liveCustomers, 'customer')},{' '}
          {plural(liveTeam, 'team member')}.
        </p>
      </div>

      <div className="card" style={{ marginTop: '1rem' }}>
        <h3>Services and features</h3>
        <form className="gf" onSubmit={(event) => void addFeature(event)}>
          <div>
            <label htmlFor="ft">Name</label>
            <input
              id="ft"
              required
              value={featureTitle}
              onChange={(event) => setFeatureTitle(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="fd">Short description</label>
            <input
              id="fd"
              required
              value={featureDescription}
              onChange={(event) => setFeatureDescription(event.target.value)}
            />
          </div>
          <button type="submit" className="btn" disabled={busy}>
            <Icon name="plus" />
            Add service
          </button>
        </form>
        {features.map((feature) => {
          const key = `f:${feature.id}`;
          return (
            <div className="at" key={feature.id}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <b>{feature.title}</b>
                <small>{feature.description}</small>
              </span>
              <button
                type="button"
                className={`ch${feature.website ? ' on' : ''}`}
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
                className="btn d"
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

      <div className="two">
        <div className="card">
          <h3>Customers shown on the website</h3>
          <div className="chips">
            {customers.map((customer) => (
              <button
                key={customer.id}
                type="button"
                className={`ch${customer.website ? ' on' : ''}`}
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
        <div className="card">
          <h3>Team shown on the website</h3>
          <div className="chips">
            {team.map((member) => (
              <button
                key={member.id}
                type="button"
                className={`ch${member.website ? ' on' : ''}`}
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
