'use client';

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { initials, NAV, ROLE_NAMES, ROLES } from '@/lib/portal';
import { badgeClass, buttonClass, cardClass } from '@/lib/ui';
import type { Role, TeamMember, ViewProps } from '@/lib/types';
import { useConfirm } from '@/hooks/useConfirm';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const WEBSITE_ORIGIN = 'http://127.0.0.1:3000';
const labelClass = 'font-bold';

function resolvePhotoSrc(src?: string): string {
  if (!src) return '';
  if (src.startsWith('/')) return `${WEBSITE_ORIGIN}${src}`;
  return src;
}

function readImageFile(
  file: File,
  onError: (msg: string) => void,
  onSuccess: (dataUrl: string) => void,
) {
  if (!file.type.startsWith('image/')) {
    onError('Please choose a valid image file (PNG, JPG, WebP).');
    return;
  }
  if (file.size > MAX_PHOTO_BYTES) {
    onError('Photo must be under 2 MB.');
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    const dataUrl = typeof reader.result === 'string' ? reader.result : '';
    if (dataUrl) onSuccess(dataUrl);
  };
  reader.readAsDataURL(file);
}

export function TeamView({ state, busy, run, toast }: ViewProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [department, setDepartment] = useState('');
  const [bio, setBio] = useState('');
  const [photo, setPhoto] = useState('');
  const [role, setRole] = useState<Role>('Trainer');
  const addPhotoRef = useRef<HTMLInputElement>(null);
  const { pending, ask } = useConfirm();

  const [viewingMemberId, setViewingMemberId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editTitle, setEditTitle] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editDepartment, setEditDepartment] = useState('');
  const [editBio, setEditBio] = useState('');
  const [editPhoto, setEditPhoto] = useState('');
  const [editRole, setEditRole] = useState<Role>('Trainer');

  const onAddPhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    readImageFile(file, toast, setPhoto);
  };

  const onEditPhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    readImageFile(file, toast, setEditPhoto);
  };

  const addMember = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!photo) {
      toast('3×4 portrait photo is required.');
      return;
    }
    if (
      !name.trim() ||
      !title.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !department.trim() ||
      !bio.trim()
    ) {
      toast('Please fill in all required member information.');
      return;
    }
    await run(
      () =>
        portalApi.addTeam({
          name: name.trim(),
          title: title.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          department: department.trim(),
          bio: bio.trim(),
          photo,
          role,
        }),
      'Team member registered',
    );
    setName('');
    setTitle('');
    setEmail('');
    setPhone('');
    setDepartment('');
    setBio('');
    setPhoto('');
    setShowAddForm(false);
    if (addPhotoRef.current) addPhotoRef.current.value = '';
  };

  const startEdit = (member: TeamMember) => {
    setEditingId(member.id);
    setEditName(member.name);
    setEditTitle(member.title);
    setEditEmail(member.email);
    setEditPhone(member.phone ?? '');
    setEditDepartment(member.department ?? '');
    setEditBio(member.bio ?? '');
    setEditPhoto(member.photo ?? '');
    setEditRole(member.role);
  };

  const saveEdit = async (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    if (
      !editName.trim() ||
      !editTitle.trim() ||
      !editEmail.trim() ||
      !editPhone.trim() ||
      !editDepartment.trim() ||
      !editBio.trim()
    ) {
      toast('All member information fields are required.');
      return;
    }
    await run(
      () =>
        portalApi.updateTeam(id, {
          name: editName.trim(),
          title: editTitle.trim(),
          email: editEmail.trim().toLowerCase(),
          phone: editPhone.trim(),
          department: editDepartment.trim(),
          bio: editBio.trim(),
          photo: editPhoto,
          role: editRole,
        }),
      'Team member updated',
    );
    setEditingId(null);
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.7rem] font-bold">Team</h1>
          <p className="text-mute">
            Team directory with 3×4 portrait photos and complete profile details.
          </p>
        </div>
        <button
          type="button"
          className={buttonClass('primary')}
          onClick={() => setShowAddForm(true)}
        >
          <Icon name="user-plus" />
          Add Team Member
        </button>
      </div>

      <PortalModal
        open={showAddForm}
        title="Register Team Member"
        subtitle="3×4 portrait photo and complete profile information are required."
        onClose={() => setShowAddForm(false)}
      >
        <form
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          onSubmit={(event) => void addMember(event)}
        >
        <div className="flex items-center gap-4 sm:col-span-2">
          <div className="grid h-[96px] w-[72px] flex-none place-items-center overflow-hidden rounded-xl border-2 border-dashed border-brand/40 bg-page text-center text-[0.72rem] font-bold text-mute">
            {photo ? (
              <img
                src={photo}
                alt="3x4 preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <span>3×4 Photo *</span>
            )}
          </div>
          <div>
            <label htmlFor="tphoto" className="block font-bold">
              3×4 Portrait Photo (Required) *
            </label>
            <p className="mb-2 text-[0.82rem] text-mute">
              Upload a clear 3×4 portrait photo (PNG/JPG under 2 MB).
            </p>
            <label
              htmlFor="tphoto"
              className={`mt-0 ${buttonClass('outline', { small: true })}`}
            >
              <Icon name="image" />
              {photo ? 'Change 3×4 Photo' : 'Upload 3×4 Photo'}
            </label>
            <input
              ref={addPhotoRef}
              id="tphoto"
              type="file"
              accept="image/*"
              hidden
              onChange={onAddPhotoChange}
            />
          </div>
        </div>

        <div>
          <label htmlFor="tn" className="block">
            Full name *
          </label>
          <input
            id="tn"
            required
            placeholder="e.g. Abebe Kebede"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="tp" className="block">
            Job title *
          </label>
          <input
            id="tp"
            required
            placeholder="e.g. Backend Engineer"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="te" className="block">
            Email *
          </label>
          <input
            id="te"
            type="email"
            required
            placeholder="name@hibret.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="tph" className="block">
            Phone number *
          </label>
          <input
            id="tph"
            type="tel"
            required
            placeholder="+251 9XX XXX XXX"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="tdept" className="block">
            Department / Specialty *
          </label>
          <input
            id="tdept"
            required
            placeholder="e.g. Engineering & Cloud"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="tr" className="block">
            Portal access *
          </label>
          <select
            id="tr"
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}
          >
            {ROLE_NAMES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="tbio" className="block">
            Full Bio &amp; Responsibilities *
          </label>
          <textarea
            id="tbio"
            required
            rows={2}
            placeholder="Describe role, experience and key responsibilities..."
            value={bio}
            onChange={(event) => setBio(event.target.value)}
          />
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
            <Icon name="user-plus" />
            Register Team Member
          </button>
        </div>
      </form>
      </PortalModal>

      {/* Professional Horizontal Excel-Style Team Table */}
      <div className={`${cardClass} my-4 overflow-hidden !p-0`}>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[0.88rem]">
            <thead>
              <tr className="border-b border-line bg-[#f4f7fc] text-[0.76rem] font-extrabold uppercase tracking-wider text-mute">
                <th className="px-4 py-3">Photo (3×4)</th>
                <th className="px-4 py-3">Name &amp; Role</th>
                <th className="px-4 py-3">Job Title &amp; Department</th>
                <th className="px-4 py-3">Contact</th>
                <th className="min-w-[240px] px-4 py-3">Bio</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {state.data.team.map((member) => {
                const key = `t:${member.id}`;
                const isMe = member.name === state.user.name;
                const photoSrc = resolvePhotoSrc(member.photo);

                return (
                  <tr
                    key={member.id}
                    className="transition-colors hover:bg-[#f8faff]"
                  >
                    <td className="px-4 py-3">
                      {photoSrc ? (
                        <img
                          src={photoSrc}
                          alt={member.name}
                          className="h-[68px] w-[51px] rounded-lg border border-line object-cover"
                        />
                      ) : (
                        <span className="grid h-[68px] w-[51px] place-items-center rounded-lg bg-brand text-[0.9rem] font-extrabold text-white">
                          {initials(member.name)}
                        </span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="font-bold text-ink">{member.name}</div>
                      <span className={`mt-1 ${badgeClass('b')}`}>
                        {member.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-ink">
                        {member.title}
                      </div>
                      {member.department ? (
                        <div className="text-[0.8rem] text-mute">
                          {member.department}
                        </div>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <div className="text-ink">{member.email}</div>
                      {member.phone ? (
                        <div className="text-[0.8rem] text-mute">
                          {member.phone}
                        </div>
                      ) : null}
                    </td>
                    <td className="max-w-[320px] px-4 py-3 text-[0.82rem] leading-snug text-mute">
                      {member.bio || '—'}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          className={buttonClass('outline', { small: true })}
                          onClick={() => setViewingMemberId(member.id)}
                        >
                          <Icon name="eye" />
                          View
                        </button>
                        <button
                          type="button"
                          className={buttonClass('outline', { small: true })}
                          aria-label={`Edit ${member.name}`}
                          disabled={busy}
                          onClick={() => startEdit(member)}
                        >
                          <Icon name="pencil" />
                          Edit
                        </button>
                        {isMe ? null : (
                          <button
                            type="button"
                            className={buttonClass('danger', { small: true })}
                            aria-label={`Remove ${member.name}`}
                            disabled={busy}
                            onClick={() =>
                              ask(key, () =>
                                void run(
                                  () => portalApi.removeTeam(member.id),
                                  'Removed',
                                ),
                              )
                            }
                          >
                            {pending === key ? (
                              'Confirm'
                            ) : (
                              <>
                                <Icon name="trash-2" />
                                Remove
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <PortalModal
        open={viewingMemberId !== null}
        title="Team Member Profile"
        onClose={() => setViewingMemberId(null)}
      >
        {(() => {
          const m = state.data.team.find((item) => item.id === viewingMemberId);
          if (!m) return null;
          const photoSrc = resolvePhotoSrc(m.photo);
          return (
            <div className="grid gap-4">
              <div className="flex flex-wrap items-start gap-4">
                {photoSrc ? (
                  <img
                    src={photoSrc}
                    alt={m.name}
                    className="h-[132px] w-[99px] flex-none rounded-xl border border-line object-cover shadow-xs"
                  />
                ) : (
                  <span className="grid h-[132px] w-[99px] flex-none place-items-center rounded-xl bg-brand text-[1.4rem] font-extrabold text-white">
                    {initials(m.name)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <span className={badgeClass('b')}>{m.role}</span>
                  <h3 className="mt-1.5 text-[1.25rem] font-extrabold text-ink">
                    {m.name}
                  </h3>
                  <p className="font-semibold text-ink">{m.title}</p>
                  {m.department ? (
                    <p className="text-[0.86rem] text-mute">{m.department}</p>
                  ) : null}
                  <p className="mt-2 text-[0.86rem] text-mute">
                    {m.email}
                    {m.phone ? ` · ${m.phone}` : ''}
                  </p>
                </div>
              </div>
              {m.bio ? (
                <p className="rounded-xl border border-line bg-page p-3.5 text-[0.9rem] text-ink">
                  {m.bio}
                </p>
              ) : null}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  className={buttonClass('outline')}
                  onClick={() => {
                    setViewingMemberId(null);
                    startEdit(m);
                  }}
                >
                  <Icon name="pencil" />
                  Edit Member
                </button>
                <button
                  type="button"
                  className={buttonClass('primary')}
                  onClick={() => setViewingMemberId(null)}
                >
                  Close
                </button>
              </div>
            </div>
          );
        })()}
      </PortalModal>

      <PortalModal
        open={editingId !== null}
        title="Edit Team Member"
        onClose={() => setEditingId(null)}
      >
        {editingId !== null ? (
          <form
            onSubmit={(event) => void saveEdit(event, editingId)}
            className="grid gap-3 sm:grid-cols-2"
          >
            <div className="flex items-center gap-3 sm:col-span-2">
              <div className="grid h-[88px] w-[66px] flex-none place-items-center overflow-hidden rounded-xl border border-line bg-page">
                {editPhoto ? (
                  <img
                    src={resolvePhotoSrc(editPhoto)}
                    alt={editName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span className="text-[0.72rem] font-bold text-mute">
                    3×4
                  </span>
                )}
              </div>
              <div>
                <label
                  htmlFor={`ep-${editingId}`}
                  className={`mt-0 ${buttonClass('outline', { small: true })}`}
                >
                  <Icon name="image" />
                  Change 3×4 Photo
                </label>
                <input
                  id={`ep-${editingId}`}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={onEditPhotoChange}
                />
              </div>
            </div>
            <div>
              <label className="block text-[0.8rem] font-bold">
                Full name *
              </label>
              <input
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[0.8rem] font-bold">
                Job title *
              </label>
              <input
                required
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[0.8rem] font-bold">Email *</label>
              <input
                type="email"
                required
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[0.8rem] font-bold">Phone *</label>
              <input
                type="tel"
                required
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[0.8rem] font-bold">
                Department *
              </label>
              <input
                required
                value={editDepartment}
                onChange={(e) => setEditDepartment(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[0.8rem] font-bold">
                Portal access *
              </label>
              <select
                value={editRole}
                onChange={(e) => setEditRole(e.target.value as Role)}
              >
                {ROLE_NAMES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[0.8rem] font-bold">Bio *</label>
              <textarea
                required
                rows={2}
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
              />
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <button
                type="button"
                className={buttonClass('outline')}
                onClick={() => setEditingId(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className={buttonClass('primary')}
                disabled={busy}
              >
                <Icon name="check" />
                Save Changes
              </button>
            </div>
          </form>
        ) : null}
      </PortalModal>

      <div className={cardClass}>
        <h3 className={`${labelClass} font-display`}>What each role can see</h3>
        {ROLE_NAMES.map((item) => (
          <p key={item}>
            <b>{item}:</b>{' '}
            <span className="text-mute">
              {ROLES[item].map((key) => NAV[key].label).join(', ')}
            </span>
          </p>
        ))}
      </div>
    </>
  );
}
