'use client';

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { portalApi } from '@/lib/api';
import { getWebsiteOrigin, initials, NAV, ROLE_NAMES, ROLES } from '@/lib/portal';
import { badgeClass, buttonClass, cardClass } from '@/lib/ui';
import type { Role, TeamMember, ViewProps } from '@/lib/types';
import { useConfirm } from '@/hooks/useConfirm';
import { Icon } from '../Icon';
import { PortalModal } from '../PortalModal';

const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
const labelClass = 'font-bold';

function resolvePhotoSrc(src?: string): string {
  if (!src) return '';
  if (src.startsWith('/')) return `${getWebsiteOrigin()}${src}`;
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
  const [viewMode, setViewMode] = useState<'hierarchy' | 'table'>('hierarchy');
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('demo123');
  const [reportsTo, setReportsTo] = useState('t3');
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
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editReportsTo, setEditReportsTo] = useState('');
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
          username: username.trim().toLowerCase() || undefined,
          password: password.trim() || undefined,
          reportsTo: reportsTo || undefined,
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
    setUsername('');
    setPassword('demo123');
    setPhone('');
    setDepartment('');
    setBio('');
    setPhoto('');
    setShowAddForm(false);
    if (addPhotoRef.current) addPhotoRef.current.value = '';
  };

  const openAddUnder = (leaderId: string) => {
    setReportsTo(leaderId);
    setShowAddForm(true);
  };

  const startEdit = (member: TeamMember) => {
    setEditingId(member.id);
    setEditName(member.name);
    setEditTitle(member.title);
    setEditEmail(member.email);
    setEditUsername(member.username ?? '');
    setEditPassword('');
    setEditReportsTo(member.reportsTo ?? '');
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
          username: editUsername.trim().toLowerCase() || undefined,
          password: editPassword.trim() || undefined,
          reportsTo: editReportsTo,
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

  const leaders = state.data.team.filter(
    (m) =>
      m.role === 'Co-Founder' ||
      m.role === 'Team Leader' ||
      m.role === 'Admin',
  );
  const coFounders = state.data.team.filter(
    (m) =>
      m.role === 'Co-Founder' ||
      m.role === 'Admin' ||
      (m.role === 'Team Leader' && !m.reportsTo),
  );
  const childrenOf = (managerId: string) =>
    state.data.team.filter((m) => m.reportsTo === managerId);
  const assignedIds = new Set<string>();
  for (const cf of coFounders) {
    assignedIds.add(cf.id);
    for (const child of childrenOf(cf.id)) {
      assignedIds.add(child.id);
      for (const grand of childrenOf(child.id)) {
        assignedIds.add(grand.id);
      }
    }
  }
  const unassignedMembers = state.data.team.filter(
    (m) => !assignedIds.has(m.id),
  );

  const renderMemberChip = (member: TeamMember, accent = 'border-line') => {
    const photoSrc = resolvePhotoSrc(member.photo);
    return (
      <div
        key={member.id}
        className={`flex flex-col justify-between rounded-xl border ${accent} bg-white p-3.5 shadow-xs`}
      >
        <div className="flex items-start gap-3">
          <div className="h-[64px] w-[48px] flex-none overflow-hidden rounded-lg border border-line bg-tint">
            {photoSrc ? (
              <img
                src={photoSrc}
                alt={member.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="grid h-full w-full place-items-center font-display text-[0.95rem] font-extrabold text-brand">
                {initials(member.name)}
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <b className="truncate text-[0.92rem] text-ink">{member.name}</b>
              <span
                className={badgeClass(
                  member.role === 'Co-Founder'
                    ? 'o'
                    : member.role === 'Team Leader'
                      ? 'b'
                      : 'w',
                )}
              >
                {member.role}
              </span>
            </div>
            <p className="truncate text-[0.8rem] font-semibold text-mute">
              {member.title}
            </p>
            <div className="mt-1 flex flex-wrap gap-2 text-[0.74rem] text-mute">
              {member.username ? (
                <span className="rounded bg-page px-1.5 py-0.5 font-bold text-brand">
                  @{member.username}
                </span>
              ) : null}
              <span className="truncate">{member.email}</span>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-1.5 border-t border-line pt-2.5">
          <span className="text-[0.72rem] font-bold text-mute">
            Access: {ROLES[member.role].length} modules
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setViewingMemberId(member.id)}
              className="rounded-lg border border-line bg-white px-2 py-1 text-[0.74rem] font-bold text-ink hover:border-brand hover:text-brand"
            >
              View
            </button>
            <button
              type="button"
              onClick={() => startEdit(member)}
              className="rounded-lg border border-line bg-white px-2 py-1 text-[0.74rem] font-bold text-ink hover:border-brand hover:text-brand"
            >
              Edit
            </button>
            {member.role === 'Co-Founder' || member.role === 'Team Leader' ? (
              <button
                type="button"
                onClick={() => openAddUnder(member.id)}
                className="rounded-lg border border-brand/30 bg-tint px-2 py-1 text-[0.74rem] font-bold text-brand hover:bg-brand hover:text-white"
              >
                + Team
              </button>
            ) : null}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[1.7rem] font-bold">
            Team &amp; Hierarchy
          </h1>
          <p className="text-mute">
            Co-Founders, Team Leaders (e.g. Mequannent Worku), and reporting
            team members with individual usernames, passwords, and role access.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-xl border border-line bg-white p-1">
            {(
              [
                ['hierarchy', 'Hierarchy'],
                ['table', 'Table'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setViewMode(key)}
                className={`rounded-lg px-3 py-1.5 text-[0.8rem] font-bold transition ${
                  viewMode === key
                    ? 'bg-brand text-white shadow-xs'
                    : 'text-mute hover:text-ink'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <button
            type="button"
            className={buttonClass('primary')}
            onClick={() => {
              setReportsTo('t3');
              setShowAddForm(true);
            }}
          >
            <Icon name="user-plus" />
            Add Team Member
          </button>
        </div>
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
        <div>
          <label htmlFor="tman" className="block">
            Reports To (Leader / Manager)
          </label>
          <select
            id="tman"
            value={reportsTo}
            onChange={(event) => setReportsTo(event.target.value)}
          >
            <option value="">Top Leadership</option>
            {leaders.map((leader) => (
              <option key={leader.id} value={leader.id}>
                {leader.name} ({leader.role})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="tun" className="block">
            Username (for login) *
          </label>
          <input
            id="tun"
            required
            placeholder="e.g. mworku"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="tpw" className="block">
            Portal Password *
          </label>
          <input
            id="tpw"
            type="text"
            required
            placeholder="Set login password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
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

      {/* Organization Hierarchy View */}
      {viewMode === 'hierarchy' ? (
        <div className="my-4 grid gap-5">
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {coFounders.map((founder) => {
              const directReports = childrenOf(founder.id);
              return (
                <section
                  key={founder.id}
                  className="rounded-2xl border border-brand/25 bg-[#f8faff] p-4"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[0.72rem] font-extrabold uppercase tracking-wider text-brand">
                      {founder.role === 'Team Leader'
                        ? 'Team Leadership'
                        : 'Executive Leadership'}
                    </span>
                    <span className="text-[0.76rem] font-bold text-mute">
                      {directReports.length} direct{' '}
                      {directReports.length === 1 ? 'report' : 'reports'}
                    </span>
                  </div>

                  {renderMemberChip(founder, 'border-brand/35')}

                  {directReports.length > 0 ? (
                    <div className="ml-4 mt-3 grid gap-3 border-l-2 border-brand/30 pl-4">
                      {directReports.map((child) => {
                        const subTeam = childrenOf(child.id);
                        return (
                          <div key={child.id} className="grid gap-2.5">
                            {renderMemberChip(
                              child,
                              child.role === 'Team Leader'
                                ? 'border-emerald-300'
                                : 'border-line',
                            )}
                            {subTeam.length > 0 ? (
                              <div className="ml-4 grid gap-2.5 border-l-2 border-emerald-300 pl-4 sm:grid-cols-2">
                                {subTeam.map((sub) =>
                                  renderMemberChip(sub, 'border-line'),
                                )}
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  ) : null}
                </section>
              );
            })}
          </div>

          {unassignedMembers.length > 0 ? (
            <section className="rounded-2xl border border-line bg-white p-4">
              <h3 className="mb-3 font-display text-[0.98rem] font-bold text-ink">
                Other Team Members
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {unassignedMembers.map((member) => renderMemberChip(member))}
              </div>
            </section>
          ) : null}
        </div>
      ) : null}

      {/* Professional Horizontal Excel-Style Team Table */}
      <div
        className={`${cardClass} my-4 overflow-hidden !p-0 ${
          viewMode === 'hierarchy' ? 'hidden' : ''
        }`}
      >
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
            <div>
              <label className="block text-[0.8rem] font-bold">
                Reports To (Leader / Manager)
              </label>
              <select
                value={editReportsTo}
                onChange={(e) => setEditReportsTo(e.target.value)}
              >
                <option value="">Top Leadership</option>
                {leaders
                  .filter((l) => l.id !== editingId)
                  .map((leader) => (
                    <option key={leader.id} value={leader.id}>
                      {leader.name} ({leader.role})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-[0.8rem] font-bold">
                Username
              </label>
              <input
                placeholder="e.g. mworku"
                value={editUsername}
                onChange={(e) => setEditUsername(e.target.value)}
              />
            </div>
            <div>
              <label className="block text-[0.8rem] font-bold">
                New Password (leave blank to keep current)
              </label>
              <input
                type="text"
                placeholder="Leave blank to keep existing"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
              />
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
