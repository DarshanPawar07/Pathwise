import { useEffect, useState, useCallback } from 'react';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { userService } from '@/services/userService';
import type { UserResponse, PagedResult } from '@/types';
import { Search, UserPlus, X, ChevronLeft, ChevronRight, AlertTriangle, Shield, BookOpen, GraduationCap, UserX, UserCheck, ChevronDown } from 'lucide-react';

const ROLE_FILTERS = ['All', 'Student', 'Instructor', 'Admin'];
const PAGE_SIZE = 10;

const roleColor: Record<string, string> = { Student: '#4f35e8', Instructor: '#10b981', Admin: '#a855f7' };
const statusColor: Record<string, string> = { Active: '#10b981', Inactive: '#ef4444', Suspended: '#f59e0b' };

export default function AdminUsersPage() {
  const [data, setData] = useState<PagedResult<UserResponse> | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [roleFilter, setRoleFilter] = useState('All');
  const [page, setPage] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', roleName: 'Student' });
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);


  const [roleModal, setRoleModal] = useState<UserResponse | null>(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [roleLoading, setRoleLoading] = useState(false);

  const [statusModal, setStatusModal] = useState<UserResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);

  const [viewModal, setViewModal] = useState<UserResponse | null>(null);

  const fetchUsers = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const result = await userService.getAllUsers({ search: search || undefined, role: roleFilter !== 'All' ? roleFilter : undefined, page, pageSize: PAGE_SIZE });
      setData(result);
    } catch { setError('Failed to load users.'); }
    finally { setLoading(false); }
  }, [search, roleFilter, page]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);
  useEffect(() => {
    const t = setTimeout(() => { setSearch(searchInput); setPage(1); }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const showSuccess = (msg: string) => { setSuccessMsg(msg); setTimeout(() => setSuccessMsg(null), 3000); };

  const handleCreateUser = async () => {
    if (!form.firstName || !form.lastName || !form.email || !form.password) { setFormError('All fields are required.'); return; }
    setFormLoading(true); setFormError(null);
    try {
      await userService.createUser(form);
      setShowAddModal(false);
      showSuccess('User created successfully');
      fetchUsers();
    } catch (e: any) {
      setFormError(e?.response?.data?.message || 'Failed to create user.');
    } finally { setFormLoading(false); }
  };

  const handleRoleChange = async () => {
    if (!roleModal || !selectedRole) return;
    setRoleLoading(true);
    try {
      await userService.updateUserRole(roleModal.id, selectedRole as any);
      setRoleModal(null);
      showSuccess(`Role updated to ${selectedRole}`);
      fetchUsers();
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to update role.');
      setRoleModal(null);
    } finally { setRoleLoading(false); }
  };

  const handleToggleStatus = async () => {
    if (!statusModal) return;
    setStatusLoading(true);
    const isActive = statusModal.status === 'Active';
    try {
      if (isActive) {
        await userService.deactivateUser(statusModal.id);
      } else {
        await userService.activateUser(statusModal.id);
      }
      setStatusModal(null);
      showSuccess(`${statusModal.fullName} ${isActive ? 'deactivated' : 'activated'} successfully`);
      fetchUsers();
    } catch (e: any) {
      setError(e?.response?.data?.message || e?.message || 'Failed to update user status.');
      setStatusModal(null);
    } finally { setStatusLoading(false); }
  };

  const users = data?.items ?? [];
  const card: React.CSSProperties = { background: 'hsl(var(--card))', borderRadius: '16px', border: '1px solid hsl(var(--border))', overflow: 'hidden' };
  const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 12px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--background))', color: 'hsl(var(--foreground))', fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none', boxSizing: 'border-box' };
  const modalOverlay: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' };
  const modalBox: React.CSSProperties = { background: 'hsl(var(--card))', borderRadius: '20px', border: '1px solid hsl(var(--border))', padding: '32px', width: '100%', maxWidth: '480px', boxShadow: '0 24px 60px rgba(0,0,0,0.3)' };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: 'hsl(var(--foreground))' }}>

      {/* Add User Modal */}
      {showAddModal && (
        <div style={modalOverlay} onClick={e => { if (e.target === e.currentTarget) setShowAddModal(false); }}>
          <div style={modalBox}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '20px', fontWeight: 700, margin: 0 }}>Add New User</h2>
              <button onClick={() => setShowAddModal(false)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={15} /></button>
            </div>
            {formError && <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', fontSize: '13px', marginBottom: '16px' }}>{formError}</div>}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="ui-grid-two" style={{ display: 'grid', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: '6px' }}>First Name</label>
                  <input value={form.firstName} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} placeholder="John" style={inputStyle} />
                </div>
                <div>
                  <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: '6px' }}>Last Name</label>
                  <input value={form.lastName} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} placeholder="Doe" style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: '6px' }}>Email</label>
                <input value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="john@example.com" type="email" style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: '6px' }}>Password</label>
                <input value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="••••••••" type="password" style={inputStyle} />
              </div>
              <div>
                <label style={{ fontSize: '12px', fontWeight: 600, color: 'hsl(var(--muted-foreground))', display: 'block', marginBottom: '6px' }}>Role</label>
                <select value={form.roleName} onChange={e => setForm(f => ({ ...f, roleName: e.target.value }))} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="Student">Student</option>
                  <option value="Instructor">Instructor</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
              <button onClick={() => setShowAddModal(false)} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Cancel</button>
              <button onClick={handleCreateUser} disabled={formLoading} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: '#4f35e8', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: formLoading ? 'not-allowed' : 'pointer', opacity: formLoading ? 0.7 : 1, fontFamily: "'DM Sans', sans-serif" }}>
                {formLoading ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* View Profile Modal */}
      {viewModal && (
        <div style={modalOverlay} onClick={e => { if (e.target === e.currentTarget) setViewModal(null); }}>
          <div style={modalBox}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '20px', fontWeight: 700, margin: 0 }}>User Profile</h2>
              <button onClick={() => setViewModal(null)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={15} /></button>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px' }}>
              <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, #4f35e8, #7c5cff)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '22px', flexShrink: 0 }}>
                {viewModal.fullName?.split(' ').map(n => n[0]).join('').toUpperCase()}
              </div>
              <div>
                <p style={{ fontSize: '18px', fontWeight: 700, margin: 0 }}>{viewModal.fullName}</p>
                <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', margin: '4px 0 0' }}>{viewModal.email}</p>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { label: 'Role', value: viewModal.roleName },
                { label: 'Status', value: viewModal.status },
                { label: 'Joined', value: new Date(viewModal.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) },
              ].map(({ label, value }) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderRadius: '10px', background: 'hsl(var(--muted))' }}>
                  <span style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))' }}>{label}</span>
                  <span style={{ fontSize: '13px', fontWeight: 600 }}>{value}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setViewModal(null)} style={{ width: '100%', marginTop: '20px', padding: '11px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Close</button>
          </div>
        </div>
      )}

      {/* Change Role Modal */}
      {roleModal && (
        <div style={modalOverlay} onClick={e => { if (e.target === e.currentTarget) setRoleModal(null); }}>
          <div style={{ ...modalBox, maxWidth: '400px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
              <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '18px', fontWeight: 700, margin: 0 }}>Change Role</h2>
              <button onClick={() => setRoleModal(null)} style={{ width: '32px', height: '32px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={15} /></button>
            </div>
            <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', margin: '0 0 20px' }}>Changing role for <strong>{roleModal.fullName}</strong></p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '20px' }}>
              {['Student', 'Instructor', 'Admin'].map(r => (
                <button key={r} onClick={() => setSelectedRole(r)}
                  style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '10px', border: `2px solid ${selectedRole === r ? roleColor[r] : 'hsl(var(--border))'}`, background: selectedRole === r ? `${roleColor[r]}12` : 'transparent', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif", transition: 'all 0.15s' }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: `${roleColor[r]}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {r === 'Student' && <GraduationCap size={15} color={roleColor[r]} />}
                    {r === 'Instructor' && <BookOpen size={15} color={roleColor[r]} />}
                    {r === 'Admin' && <Shield size={15} color={roleColor[r]} />}
                  </div>
                  <span style={{ fontSize: '14px', fontWeight: 600, color: selectedRole === r ? roleColor[r] : 'hsl(var(--foreground))' }}>{r}</span>
                  {r === roleModal.roleName && (
                    <span style={{ marginLeft: 'auto', fontSize: '11px', color: 'hsl(var(--muted-foreground))', fontWeight: 400 }}>current</span>
                  )}
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={() => setRoleModal(null)} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Cancel</button>
              <button onClick={handleRoleChange} disabled={!selectedRole || selectedRole === roleModal.roleName || roleLoading}
                style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: '#4f35e8', color: '#fff', fontSize: '13px', fontWeight: 600, cursor: (!selectedRole || selectedRole === roleModal.roleName || roleLoading) ? 'not-allowed' : 'pointer', opacity: (!selectedRole || selectedRole === roleModal.roleName || roleLoading) ? 0.6 : 1, fontFamily: "'DM Sans', sans-serif" }}>
                {roleLoading ? 'Saving...' : 'Save Role'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Activate / Deactivate Modal */}
      {statusModal && (
        <div style={modalOverlay} onClick={e => { if (e.target === e.currentTarget) setStatusModal(null); }}>
          <div style={{ ...modalBox, maxWidth: '400px' }}>
            {(() => {
              const isActive = statusModal.status === 'Active';
              const accentColor = isActive ? '#ef4444' : '#10b981';
              return (
                <>
                  <div style={{ textAlign: 'center', padding: '8px 0 20px' }}>
                    <div style={{ width: '56px', height: '56px', borderRadius: '50%', background: `${accentColor}1a`, display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                      {isActive ? <UserX size={24} color={accentColor} /> : <UserCheck size={24} color={accentColor} />}
                    </div>
                    <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: '18px', fontWeight: 700, margin: '0 0 8px' }}>
                      {isActive ? 'Deactivate User' : 'Activate User'}
                    </h2>
                    <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', margin: 0 }}>
                      {isActive
                        ? <>Are you sure you want to deactivate <strong>{statusModal.fullName}</strong>? They will lose access to the platform.</>
                        : <>Reactivate <strong>{statusModal.fullName}</strong>? They will regain full access to the platform.</>}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '10px', marginTop: '8px' }}>
                    <button onClick={() => setStatusModal(null)} style={{ flex: 1, padding: '11px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'transparent', color: 'hsl(var(--foreground))', fontSize: '13px', fontWeight: 500, cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>Cancel</button>
                    <button onClick={handleToggleStatus} disabled={statusLoading}
                      style={{ flex: 1, padding: '11px', borderRadius: '10px', border: 'none', background: accentColor, color: '#fff', fontSize: '13px', fontWeight: 600, cursor: statusLoading ? 'not-allowed' : 'pointer', opacity: statusLoading ? 0.7 : 1, fontFamily: "'DM Sans', sans-serif" }}>
                      {statusLoading ? 'Updating...' : isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="ui-page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: '28px', fontWeight: 700, margin: 0 }}>User Management</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '14px', margin: '6px 0 0' }}>{data ? `${data.totalCount} total users` : 'Loading...'}</p>
        </div>
        <button onClick={() => { setShowAddModal(true); setForm({ firstName: '', lastName: '', email: '', password: '', roleName: 'Student' }); setFormError(null); }}
          style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 18px', borderRadius: '10px', background: '#4f35e8', color: '#fff', fontWeight: 600, fontSize: '13px', border: 'none', cursor: 'pointer', fontFamily: "'DM Sans', sans-serif" }}>
          <UserPlus size={15} /> Add User
        </button>
      </div>

      {error && <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 16px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: '#ef4444', fontSize: '13px', marginBottom: '16px' }}><AlertTriangle size={15} />{error}<button style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer' }} onClick={() => setError(null)}>Dismiss</button></div>}
      {successMsg && <div style={{ padding: '12px 16px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', color: '#10b981', fontSize: '13px', marginBottom: '16px' }}>✓ {successMsg}</div>}

      {/* Filters */}
      <div className="ui-filter-bar" style={{ display: 'flex', gap: '12px', marginBottom: '20px', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1 }}>
          <Search size={15} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'hsl(var(--muted-foreground))' }} />
          <input placeholder="Search users..." value={searchInput} onChange={e => setSearchInput(e.target.value)}
            style={{ width: '100%', padding: '10px 14px 10px 40px', borderRadius: '10px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', color: 'hsl(var(--foreground))', fontSize: '13px', fontFamily: "'DM Sans', sans-serif", outline: 'none', boxSizing: 'border-box' }} />
        </div>
        <div style={{ display: 'flex', gap: '4px', background: 'hsl(var(--muted))', padding: '4px', borderRadius: '10px' }}>
          {ROLE_FILTERS.map(r => (
            <button key={r} onClick={() => { setRoleFilter(r); setPage(1); }}
              style={{ padding: '6px 14px', borderRadius: '8px', border: 'none', cursor: 'pointer', fontSize: '12px', fontWeight: 500, fontFamily: "'DM Sans', sans-serif", background: roleFilter === r ? 'hsl(var(--card))' : 'transparent', color: roleFilter === r ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))', boxShadow: roleFilter === r ? '0 1px 4px rgba(0,0,0,0.1)' : 'none', transition: 'all 0.15s' }}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div style={card}>
        {loading ? (
          <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ height: '56px', borderRadius: '10px', background: 'hsl(var(--muted))' }} />)}
          </div>
        ) : users.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 24px', color: 'hsl(var(--muted-foreground))' }}>No users found</div>
        ) : (
          <div>
            {users.map((u, i) => {
              const initials = u.fullName?.split(' ').map(n => n[0]).join('').toUpperCase() ?? '?';
              const isActive = u.status === 'Active';
              return (
                <div key={u.id} className="ui-user-row" style={{ display: 'flex', alignItems: 'center', gap: '16px', padding: '16px 24px', borderBottom: i < users.length - 1 ? '1px solid hsl(var(--border))' : 'none', transition: 'background 0.15s', position: 'relative' }}
                  onMouseEnter={e => (e.currentTarget as HTMLElement).style.background = 'hsl(var(--muted))'}
                  onMouseLeave={e => (e.currentTarget as HTMLElement).style.background = 'transparent'}>
                  <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'linear-gradient(135deg, #4f35e8, #7c5cff)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '13px', flexShrink: 0 }}>{initials}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '14px', fontWeight: 600, margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.fullName}</p>
                    <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', margin: '2px 0 0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.email}</p>
                  </div>
                  <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, background: `${roleColor[u.roleName] ?? '#888'}18`, color: roleColor[u.roleName] ?? '#888' }}>{u.roleName}</span>
                  <span style={{ padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 600, background: `${statusColor[u.status] ?? '#888'}18`, color: statusColor[u.status] ?? '#888' }}>{u.status}</span>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button type="button" aria-label={`Manage ${u.fullName}`}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs font-medium data-[state=open]:bg-muted">
                        Manage <ChevronDown size={12} aria-hidden />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" sideOffset={6} className="w-48">
                      <DropdownMenuItem className="gap-2 py-2" onSelect={() => setViewModal(u)}>
                        <GraduationCap size={16} aria-hidden /> View Profile
                      </DropdownMenuItem>
                      <DropdownMenuItem className="gap-2 py-2" onSelect={() => {
                        setRoleModal(u);
                        setSelectedRole(u.roleName);
                      }}>
                        <Shield size={16} aria-hidden /> Change Role
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem className="gap-2 py-2" onSelect={() => setStatusModal(u)}>
                        {isActive ? <UserX size={16} aria-hidden /> : <UserCheck size={16} aria-hidden />}
                        {isActive ? 'Deactivate' : 'Activate'}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            })}
          </div>
        )}
        {data && data.totalPages > 1 && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 24px', borderTop: '1px solid hsl(var(--border))' }}>
            <span style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>Page {data.page} of {data.totalPages}</span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button disabled={!data.hasPrev || loading} onClick={() => setPage(p => p - 1)} style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', cursor: data.hasPrev ? 'pointer' : 'not-allowed', opacity: data.hasPrev ? 1 : 0.4 }}><ChevronLeft size={14} /></button>
              <button disabled={!data.hasNext || loading} onClick={() => setPage(p => p + 1)} style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid hsl(var(--border))', background: 'hsl(var(--card))', cursor: data.hasNext ? 'pointer' : 'not-allowed', opacity: data.hasNext ? 1 : 0.4 }}><ChevronRight size={14} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
