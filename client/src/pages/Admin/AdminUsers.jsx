import { useState, useEffect } from 'react';
import { getAllUsers, updateUserRole, deleteUser } from '../../services/adminService';
import { useSelector } from 'react-redux';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const { userInfo } = useSelector((state) => state.auth);

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const data = await getAllUsers();
            setUsers(data);
        } catch (err) {
            setError('Failed to load users');
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId, role) => {
        try {
            await updateUserRole(userId, role);
            setSuccess('User role updated!');
            loadUsers();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update role');
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return;
        try {
            await deleteUser(userId);
            setSuccess('User deleted successfully!');
            loadUsers();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to delete user');
        }
    };

    if (loading) return <p style={styles.message}>Loading users...</p>;

    return (
        <div>
            <h2 style={styles.title}>Users Management</h2>

            {error && <div style={styles.error}>{error}</div>}
            {success && <div style={styles.success}>{success}</div>}

            <div style={styles.tableWrapper}>
                <table style={styles.table}>
                    <thead>
                        <tr>
                            <th style={styles.th}>User</th>
                            <th style={styles.th}>Email</th>
                            <th style={styles.th}>Role</th>
                            <th style={styles.th}>Joined</th>
                            <th style={styles.th}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((user) => (
                            <tr key={user._id}>
                                <td style={styles.td}>
                                    <div style={styles.userName}>{user.name}</div>
                                    {user._id === userInfo._id && (
                                        <span style={styles.youBadge}>You</span>
                                    )}
                                </td>
                                <td style={styles.td}>{user.email}</td>
                                <td style={styles.td}>
                                    <span style={{
                                        ...styles.roleBadge,
                                        background: user.role === 'admin' ? '#1a1a2e' : '#e8f5e9',
                                        color: user.role === 'admin' ? '#fff' : '#27ae60',
                                    }}>
                                        {user.role}
                                    </span>
                                </td>
                                <td style={styles.td}>
                                    {new Date(user.createdAt).toLocaleDateString()}
                                </td>
                                <td style={styles.td}>
                                    {user._id !== userInfo._id ? (
                                        <div style={styles.actionBtns}>
                                            <select
                                                value={user.role}
                                                onChange={(e) => handleRoleChange(user._id, e.target.value)}
                                                style={styles.select}
                                            >
                                                <option value="customer">Customer</option>
                                                <option value="admin">Admin</option>
                                            </select>
                                            <button
                                                style={styles.deleteBtn}
                                                onClick={() => handleDelete(user._id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    ) : (
                                        <span style={styles.noAction}>—</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const styles = {
    title: { fontSize: '1.5rem', fontWeight: 'bold', color: '#1a1a2e', marginBottom: '1.5rem' },
    error: { background: '#ffe0e0', color: '#c0392b', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' },
    success: { background: '#e8f5e9', color: '#27ae60', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' },
    tableWrapper: { background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', overflow: 'hidden' },
    table: { width: '100%', borderCollapse: 'collapse' },
    th: { padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.8rem', color: '#888', textTransform: 'uppercase', borderBottom: '1px solid #eee', background: '#f9f9f9' },
    td: { padding: '0.85rem 1rem', fontSize: '0.9rem', borderBottom: '1px solid #f5f5f5' },
    userName: { fontWeight: '600', color: '#1a1a2e' },
    youBadge: { fontSize: '0.75rem', background: '#e8f0fe', color: '#3498db', padding: '2px 6px', borderRadius: '4px', marginLeft: '6px' },
    roleBadge: { padding: '3px 10px', borderRadius: '99px', fontSize: '0.8rem', fontWeight: '500' },
    actionBtns: { display: 'flex', gap: '0.5rem', alignItems: 'center' },
    select: { padding: '0.4rem', border: '1px solid #ddd', borderRadius: '6px', fontSize: '0.85rem', cursor: 'pointer' },
    deleteBtn: { padding: '0.35rem 0.75rem', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' },
    noAction: { color: '#aaa' },
    message: { color: '#666', textAlign: 'center', padding: '2rem' },
};

export default AdminUsers;