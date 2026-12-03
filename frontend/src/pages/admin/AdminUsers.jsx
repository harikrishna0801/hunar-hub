import { useState, useEffect, useCallback } from 'react';
import { getUsers, toggleUserStatus } from '../../api/admin';
import { Search, UserCheck, UserX, Users } from 'lucide-react';
import toast from 'react-hot-toast';

const ROLE_COLORS = {
  customer: 'bg-blue-50 text-blue-700 border-blue-200',
  entrepreneur: 'bg-amber-50 text-amber-700 border-amber-200',
  admin: 'bg-violet-50 text-violet-700 border-violet-200',
};

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [toggling, setToggling] = useState(null);
  const [page, setPage] = useState(1);
  const LIMIT = 20;

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: LIMIT };
      if (search) params.search = search;
      if (roleFilter !== 'all') params.role = roleFilter;
      const res = await getUsers(params);
      setUsers(res.data.data.users);
      setTotal(res.data.data.total);
    } catch {
      toast.error('Failed to load users');
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, page]);

  useEffect(() => { fetchUsers(); }, [roleFilter, page]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); fetchUsers(); };

  const handleToggle = async (id, currentStatus, name) => {
    if (!confirm(`${currentStatus ? 'Deactivate' : 'Activate'} account for ${name}?`)) return;
    setToggling(id);
    try {
      await toggleUserStatus(id);
      toast.success(`User ${currentStatus ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch {
      toast.error('Failed to update user');
    } finally {
      setToggling(null);
    }
  };

  const totalPages = Math.ceil(total / LIMIT);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-stone-800">Users</h1>
        <span className="text-sm text-stone-400">{total} total</span>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <form onSubmit={handleSearch} className="flex gap-2 flex-1">
          <div className="relative flex-1">
            <label htmlFor="user-search" className="sr-only">Search by name or email</label>
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" />
            <input
              id="user-search"
              type="text"
              placeholder="Search by name or email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 border border-stone-300 text-sm focus:outline-none focus:border-stone-500 bg-white"
            />
          </div>
          <button type="submit" className="px-4 py-2.5 bg-stone-800 text-white text-sm hover:bg-stone-700 transition-colors">
            Search
          </button>
        </form>
        <div className="flex gap-1 flex-wrap">
          {['all', 'customer', 'entrepreneur', 'admin'].map((r) => (
            <button
              key={r}
              onClick={() => { setRoleFilter(r); setPage(1); }}
              aria-pressed={roleFilter === r}
              className={`px-3 py-2 text-xs border capitalize transition-colors ${
                roleFilter === r ? 'bg-stone-800 text-white border-stone-800' : 'border-stone-300 text-stone-600 hover:border-stone-500'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-stone-100 animate-pulse" />)}</div>
      ) : users.length === 0 ? (
        <div className="text-center py-20 text-stone-400">
          <Users size={40} className="mx-auto mb-3 opacity-30" />
          <p>No users found</p>
        </div>
      ) : (
        <div className="bg-white border border-stone-200 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-stone-50 border-b border-stone-200">
              <tr>
                <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wide">User</th>
                <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wide">Phone</th>
                <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wide">Role</th>
                <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wide">Joined</th>
                <th scope="col" className="px-5 py-3 text-left text-xs font-medium text-stone-500 uppercase tracking-wide">Status</th>
                <th scope="col" className="px-5 py-3 text-right text-xs font-medium text-stone-500 uppercase tracking-wide">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-stone-50 transition-colors">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center text-stone-600 font-semibold text-xs flex-shrink-0">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-stone-800 truncate">{u.name}</p>
                        <p className="text-xs text-stone-400 truncate">{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-stone-500">{u.phone || '—'}</td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2.5 py-0.5 border capitalize ${ROLE_COLORS[u.role]}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-stone-400 text-xs">
                    {new Date(u.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-5 py-4">
                    <span className={`text-xs px-2.5 py-0.5 border ${u.is_active ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-600 border-red-200'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {u.role !== 'admin' && (
                      <button
                        disabled={toggling === u.id}
                        onClick={() => handleToggle(u.id, u.is_active, u.name)}
                        aria-label={`${u.is_active ? 'Deactivate' : 'Activate'} ${u.name}`}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors disabled:opacity-60 ${
                          u.is_active ? 'text-red-600 hover:bg-red-50' : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                      >
                        {u.is_active ? <><UserX size={13} aria-hidden="true" /> Deactivate</> : <><UserCheck size={13} aria-hidden="true" /> Activate</>}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-5">
          <button disabled={page === 1} onClick={() => setPage(page - 1)}
            className="px-4 py-2 border border-stone-300 text-sm text-stone-600 hover:border-stone-500 disabled:opacity-40 transition-colors">
            ← Previous
          </button>
          <span className="text-xs text-stone-400">Page {page} of {totalPages}</span>
          <button disabled={page >= totalPages} onClick={() => setPage(page + 1)}
            className="px-4 py-2 border border-stone-300 text-sm text-stone-600 hover:border-stone-500 disabled:opacity-40 transition-colors">
            Next →
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminUsers;
