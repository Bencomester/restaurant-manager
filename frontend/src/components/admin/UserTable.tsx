import React from 'react';
import type { AdminUserDto, UserRole } from '../../services/userAdminService';

interface UserTableProps {
    users: AdminUserDto[];
    currentUsername?: string;
    onRoleChange: (userId: number, newRole: UserRole) => void;
    onDeleteUser: (userId: number, username: string) => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
    GUEST: 'Vendég',
    WAITER: 'Pincér',
    COOK: 'Szakács',
    ADMIN: 'Adminisztrátor',
};

const extractRole = (user: AdminUserDto): UserRole => {
    const raw =
        user.role ??
        (Array.isArray(user.roles) ? user.roles[0] : '') ??
        'GUEST';
    const normalized = String(raw).replace(/^ROLE_/i, '').toUpperCase();

    if (normalized === 'ADMIN' || normalized === 'WAITER' || normalized === 'COOK') {
        return normalized;
    }
    return 'GUEST';
};

export const UserTable: React.FC<UserTableProps> = ({
                                                        users,
                                                        currentUsername,
                                                        onRoleChange,
                                                        onDeleteUser,
                                                    }) => {
    if (users.length === 0) {
        return <p className="empty-state">Nincs megjeleníthető felhasználó a rendszerben.</p>;
    }

    return (
        <div className="table-responsive">
            <table className="admin-table">
                <thead>
                <tr>
                    <th>ID</th>
                    <th>Felhasználónév</th>
                    <th>Teljes név</th>
                    <th>E-mail</th>
                    <th>Telefonszám</th>
                    <th>Szerepkör</th>
                    <th>Műveletek</th>
                </tr>
                </thead>
                <tbody>
                {users.map((user) => {
                    const role = extractRole(user);
                    const isSelf =
                        Boolean(currentUsername) &&
                        user.username.toLowerCase() === currentUsername!.toLowerCase();
                    const displayName = user.fullName || user.name || '—';
                    const displayEmail = user.email || '—';
                    const displayPhone = user.phone || user.phoneNumber || '—';

                    return (
                        <tr key={user.id}>
                            <td>#{user.id}</td>
                            <td>
                                <strong>{user.username}</strong>
                                {isSelf && (
                                    <span
                                        style={{
                                            marginLeft: '8px',
                                            fontSize: '0.75rem',
                                            padding: '2px 6px',
                                            borderRadius: '4px',
                                            backgroundColor: '#fef3c7',
                                            color: '#92400e',
                                        }}
                                    >
                      Saját fiók
                    </span>
                                )}
                            </td>
                            <td>{displayName}</td>
                            <td>{displayEmail}</td>
                            <td>{displayPhone}</td>
                            <td>
                                <select
                                    value={role}
                                    disabled={isSelf}
                                    onChange={(e) => onRoleChange(user.id, e.target.value as UserRole)}
                                    style={{
                                        padding: '6px 10px',
                                        borderRadius: '6px',
                                        border: '1px solid #d1d5db',
                                        fontWeight: 500,
                                        cursor: isSelf ? 'not-allowed' : 'pointer',
                                    }}
                                >
                                    {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                                        <option key={r} value={r}>
                                            {ROLE_LABELS[r]} ({r})
                                        </option>
                                    ))}
                                </select>
                            </td>
                            <td>
                                <button
                                    type="button"
                                    className="btn btn-danger btn-sm"
                                    disabled={isSelf}
                                    title={isSelf ? 'A saját fiókodat nem törölheted' : 'Felhasználó törlése'}
                                    onClick={() => onDeleteUser(user.id, user.username)}
                                >
                                    Törlés
                                </button>
                            </td>
                        </tr>
                    );
                })}
                </tbody>
            </table>
        </div>
    );
};