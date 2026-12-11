import { useEffect, useMemo, useState } from 'react';
import { Search, Users as UsersIcon, Eye, X, AlertCircle } from 'lucide-react';
import { authService } from '../../services/authService';
import { getApiErrorMessage } from '../../services/api';
import Loader from '../../components/common/Loader';
import EmptyState from '../../components/common/EmptyState';

export function Users() {
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await authService.getAllUsers();
        if (active) setUsers(data);
      } catch (err) {
        if (active) {
          setError(getApiErrorMessage(err, 'Failed to fetch registered users.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return users.filter((u) => {
      const matchesRole = roleFilter === 'all' || u.role === roleFilter;
      const matchesQuery =
        !q ||
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [users, searchTerm, roleFilter]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
      <div className="page-header-row">
        <div>
          <h1>User Management</h1>
          <p>View all registered Nutrify members and their profile metrics</p>
        </div>
        <span style={{ fontSize: '0.88rem', color: 'var(--color-muted)', fontWeight: 600 }}>
          {filteredUsers.length} user(s)
        </span>
      </div>

      <div className="filter-toolbar">
        <div className="input-with-icon filter-search">
          <Search size={17} className="input-icon-left" />
          <input
            type="search"
            className="form-input"
            placeholder="Search by user name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search users"
          />
        </div>

        <div className="filter-chips" role="group" aria-label="Filter by role">
          {['all', 'user', 'admin'].map((role) => (
            <button
              key={role}
              type="button"
              className={`filter-chip ${roleFilter === role ? 'active' : ''}`}
              onClick={() => setRoleFilter(role)}
            >
              {role === 'all' ? 'All Roles' : role.charAt(0).toUpperCase() + role.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <Loader text="Loading registered users..." />
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={UsersIcon}
          title="No matching users"
          description="Try adjusting your search query or role filter."
        />
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>User Name</th>
                <th>Email</th>
                <th>Age</th>
                <th>Height</th>
                <th>Weight</th>
                <th>Role</th>
                <th>Registered</th>
                <th>Details</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.age}</td>
                  <td>{u.height} cm</td>
                  <td>{u.weight} kg</td>
                  <td>
                    <span className={`badge ${u.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td>
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => setSelectedUser(u)}
                    >
                      <Eye size={14} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedUser && (
        <div className="modal-backdrop" onClick={() => setSelectedUser(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>User Profile</h3>
              <button
                type="button"
                className="toast-close"
                onClick={() => setSelectedUser(null)}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="nutrient-row">
                <span>Full Name</span>
                <strong>{selectedUser.name}</strong>
              </div>
              <div className="nutrient-row">
                <span>Email</span>
                <strong>{selectedUser.email}</strong>
              </div>
              <div className="nutrient-row">
                <span>Role</span>
                <strong style={{ textTransform: 'capitalize' }}>{selectedUser.role}</strong>
              </div>
              <div className="nutrient-row">
                <span>Age</span>
                <strong>{selectedUser.age} years</strong>
              </div>
              <div className="nutrient-row">
                <span>Height</span>
                <strong>{selectedUser.height} cm</strong>
              </div>
              <div className="nutrient-row">
                <span>Weight</span>
                <strong>{selectedUser.weight} kg</strong>
              </div>
              <div className="nutrient-row">
                <span>Joined</span>
                <strong>
                  {selectedUser.createdAt
                    ? new Date(selectedUser.createdAt).toLocaleString()
                    : '—'}
                </strong>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
