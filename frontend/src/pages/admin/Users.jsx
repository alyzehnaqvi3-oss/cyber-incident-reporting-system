import { useCallback, useEffect, useState } from "react";
import { Dropdown, Form } from "react-bootstrap";
import { MoreVertical, Search, ShieldCheck, ShieldOff, UserCheck, UserX, Users as UsersIcon } from "lucide-react";
import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useToast } from "../../context/ToastContext";
import ConfirmModal from "../../components/common/ConfirmModal";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import PageHeader from "../../components/common/PageHeader";
import StatCard from "../../components/common/StatCard";
import { errorText, formatDate, initials, timeAgo } from "../../utils/format";

export default function Users() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (search) params.set("search", search);
      if (role) params.set("role", role);
      const { data } = await api.get(`/admin/users?${params}`);
      setUsers(data.users);
    } catch (e) { toast(errorText(e), "danger"); }
  }, [search, role, toast]);

  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [load]);

  const apply = async () => {
    setBusy(true);
    try {
      await api.patch(`/admin/users/${pending.user.id}`, pending.patch);
      toast(pending.success);
      setPending(null);
      load();
    } catch (e) { toast(errorText(e), "danger"); }
    finally { setBusy(false); }
  };

  const all = users || [];
  return (
    <>
      <PageHeader eyebrow="Administration" title="User management" subtitle="View registered users, promote administrators and deactivate accounts." />
      <div className="row g-3 mb-4">
        <div className="col-sm-4"><StatCard icon={UsersIcon} label="Total accounts" value={all.length} tone="#3b82f6" /></div>
        <div className="col-sm-4"><StatCard icon={ShieldCheck} label="Administrators" value={all.filter(u => u.role === "admin").length} tone="#22d3ee" /></div>
        <div className="col-sm-4"><StatCard icon={UserX} label="Deactivated" value={all.filter(u => !u.isActive).length} tone="#f87171" /></div>
      </div>

      <div className="cy-card">
        <div className="cy-toolbar">
          <div className="cy-search flex-grow-1">
            <Search size={16} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email..." />
          </div>
          <Form.Select size="sm" className="cy-select" value={role} onChange={e => setRole(e.target.value)} aria-label="Role">
            <option value="">All roles</option>
            <option value="user">Users</option>
            <option value="admin">Administrators</option>
          </Form.Select>
        </div>
        {!users ? <Loader /> : users.length ? (
          <div className="table-responsive">
            <table className="table cy-table align-middle mb-0">
              <thead>
                <tr><th>User</th><th>Role</th><th className="d-none d-md-table-cell">Reports</th><th className="d-none d-lg-table-cell">Joined</th><th className="d-none d-lg-table-cell">Last active</th><th>Status</th><th /></tr>
              </thead>
              <tbody>
                {users.map(u => {
                  const self = String(u.id) === String(me.id);
                  return (
                    <tr key={u.id}>
                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <span className="cy-avatar sm">{initials(u.name)}</span>
                          <div className="overflow-hidden">
                            <div className="fw-semibold small text-truncate">{u.name} {self && <span className="cy-muted">(you)</span>}</div>
                            <small className="cy-muted text-truncate d-block">{u.email}</small>
                          </div>
                        </div>
                      </td>
                      <td><span className={`cy-role ${u.role === "admin" ? "admin" : ""}`}>{u.role === "admin" ? "Admin" : "User"}</span></td>
                      <td className="d-none d-md-table-cell">{u.reportCount}</td>
                      <td className="d-none d-lg-table-cell small cy-text-soft">{formatDate(u.createdAt)}</td>
                      <td className="d-none d-lg-table-cell small cy-text-soft">{u.lastLogin ? timeAgo(u.lastLogin) : "Never"}</td>
                      <td><span className={`cy-state ${u.isActive ? "on" : "off"}`}>{u.isActive ? "Active" : "Deactivated"}</span></td>
                      <td className="text-end">
                        {!self && (
                          <Dropdown align="end">
                            <Dropdown.Toggle as="button" className="btn cy-icon-btn btn-sm cy-no-caret" aria-label="Actions"><MoreVertical size={17} /></Dropdown.Toggle>
                            <Dropdown.Menu className="cy-dropdown">
                              {u.role === "user" ? (
                                <Dropdown.Item onClick={() => setPending({ user: u, patch: { role: "admin" }, title: "Make administrator?", text: `${u.name} will be able to view and manage all reports and users.`, success: `${u.name} is now an administrator.`, variant: "primary" })}>
                                  <ShieldCheck size={15} className="me-2" />Make administrator
                                </Dropdown.Item>
                              ) : (
                                <Dropdown.Item onClick={() => setPending({ user: u, patch: { role: "user" }, title: "Remove admin rights?", text: `${u.name} will become a regular user.`, success: `${u.name} is now a regular user.`, variant: "warning" })}>
                                  <ShieldOff size={15} className="me-2" />Remove admin rights
                                </Dropdown.Item>
                              )}
                              {u.isActive ? (
                                <Dropdown.Item className="text-danger" onClick={() => setPending({ user: u, patch: { isActive: false }, title: "Deactivate account?", text: `${u.name} will no longer be able to sign in. Their reports are kept.`, success: "Account deactivated.", variant: "danger" })}>
                                  <UserX size={15} className="me-2" />Deactivate account
                                </Dropdown.Item>
                              ) : (
                                <Dropdown.Item onClick={() => setPending({ user: u, patch: { isActive: true }, title: "Reactivate account?", text: `${u.name} will be able to sign in again.`, success: "Account reactivated.", variant: "success" })}>
                                  <UserCheck size={15} className="me-2" />Reactivate account
                                </Dropdown.Item>
                              )}
                            </Dropdown.Menu>
                          </Dropdown>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : <EmptyState icon={UsersIcon} title="No users found" text="Try a different search term." />}
      </div>

      <ConfirmModal show={!!pending} onHide={() => setPending(null)} busy={busy} onConfirm={apply}
        title={pending?.title} body={pending?.text} confirmText="Confirm" variant={pending?.variant} />
    </>
  );
}
