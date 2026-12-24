'use client';

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { badgeClass, buttonClass, cardClass, chipClass } from '@/lib/ui';
import type { ViewProps } from '@/lib/types';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const NEWS_CATEGORIES = [
  'New Release',
  'Product Update',
  'Announcement',
  'Partnership',
  'Training & Academy',
  'Event',
];

export function WhatsNewView({ state, busy, run, toast }: ViewProps) {
  const whatsNew = state.data.whatsNew ?? [];

  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(NEWS_CATEGORIES[0]);
  const [summary, setSummary] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [image, setImage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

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
      if (dataUrl) setImage(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const addPost = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !summary.trim()) return;
    await run(
      () =>
        portalApi.addNews({
          title: title.trim(),
          category,
          summary: summary.trim(),
          image,
          linkUrl: linkUrl.trim(),
        }),
      "Published to What's New on website",
    );
    setTitle('');
    setSummary('');
    setLinkUrl('');
    setImage('');
    setShowAddForm(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const liveCount = whatsNew.filter((item) => item.website).length;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.7rem] font-bold">
            What&apos;s New
          </h1>
          <p className="text-mute">
            Post new releases, announcements, events and updates directly to the
            public website&apos;s What&apos;s New section.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className={badgeClass('b')}>{liveCount} live on website</span>
          <button
            type="button"
            className={buttonClass('primary')}
            onClick={() => setShowAddForm(true)}
          >
            <Icon name="plus" />
            Post What&apos;s New
          </button>
        </div>
      </div>

      {/* Post New Update Modal */}
      <PortalModal
        open={showAddForm}
        title="Post New Information"
        subtitle="Share new products, features, training classes or company news."
        onClose={() => setShowAddForm(false)}
      >
        <form className="grid gap-3 sm:grid-cols-2" onSubmit={addPost}>
          <div>
            <label htmlFor="nwTitle">Headline / Title *</label>
            <input
              id="nwTitle"
              required
              placeholder="e.g. New Cargo Tracking Mobile App Released"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="nwCat">Category *</label>
            <select
              id="nwCat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {NEWS_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="nwSummary">Details / Summary *</label>
            <textarea
              id="nwSummary"
              required
              rows={3}
              placeholder="Write what is new, why it matters, and how customers can use it..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="nwLink">Link URL (optional)</label>
            <input
              id="nwLink"
              placeholder="e.g. https://... or #developed"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="nwImg">Cover Image (optional, under 2 MB)</label>
            <div className="mt-1 flex items-center gap-3">
              <label
                htmlFor="nwImg"
                className={`mt-0 ${buttonClass('outline', { small: true })}`}
              >
                <Icon name="image" />
                {image ? 'Change image' : 'Upload image'}
              </label>
              <input
                ref={fileRef}
                id="nwImg"
                type="file"
                accept="image/*"
                hidden
                onChange={uploadImage}
              />
              {image ? (
                <img
                  src={image}
                  alt="Preview"
                  className="h-10 w-16 rounded-lg border border-line object-cover"
                />
              ) : null}
            </div>
          </div>
          <div className="flex justify-end gap-2 sm:col-span-2">
            <button
              type="button"
              className={buttonClass('outline')}
              onClick={() => setShowAddForm(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className={buttonClass('primary')}
              disabled={busy}
            >
              <Icon name="send" />
              Publish to What&apos;s New
            </button>
          </div>
        </form>
      </PortalModal>

      {/* Published List */}
      <div className={cardClass}>
        <h2 className="mb-2 font-display text-[1.12rem] font-bold">
          Posted Updates ({whatsNew.length})
        </h2>
        {whatsNew.length === 0 ? (
          <p className="py-4 text-[0.9rem] text-mute">
            No updates posted yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full border-collapse text-left text-[0.88rem]">
              <thead>
                <tr className="border-b border-line bg-[#f4f7fc] text-[0.75rem] font-extrabold uppercase tracking-wider text-mute">
                  <th className="w-10 px-3 py-2.5 text-center">#</th>
                  <th className="px-4 py-2.5">Cover</th>
                  <th className="px-4 py-2.5">Title &amp; Category</th>
                  <th className="min-w-[240px] px-4 py-2.5">Summary</th>
                  <th className="px-4 py-2.5">Date</th>
                  <th className="px-4 py-2.5">Website</th>
                  <th className="px-4 py-2.5 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {whatsNew.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-[#f8faff]"
                  >
                    <td className="px-3 py-2.5 text-center font-bold text-mute">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-2.5">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-10 w-16 rounded-md border border-line object-cover"
                        />
                      ) : (
                        <span className="text-[0.76rem] text-mute">—</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="font-bold text-ink">{item.title}</div>
                      <span className={`mt-1 ${badgeClass('b')}`}>
                        {item.category}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-[0.84rem] text-mute">
                      {item.summary}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-[0.82rem] text-mute">
                      {item.date}
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      <button
                        type="button"
                        className={chipClass(item.website)}
                        disabled={busy}
                        onClick={() =>
                          void run(() => portalApi.toggleNews(item.id))
                        }
                      >
                        {item.website ? 'Shown on website' : 'Hidden'}
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-right">
                      <button
                        type="button"
                        className={buttonClass('danger', { small: true })}
                        disabled={busy}
                        onClick={() =>
                          void run(
                            () => portalApi.removeNews(item.id),
                            'Update removed',
                          )
                        }
                      >
                        <Icon name="trash-2" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
