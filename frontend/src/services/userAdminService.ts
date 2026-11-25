import { request, extractErrorMessage } from './api';

export type UserRole = 'GUEST' | 'WAITER' | 'COOK' | 'ADMIN';

export interface AdminUserDto {
    id: number;
    username: string;
    email?: string;
    fullName?: string;
    name?: string;
    phone?: string;
    phoneNumber?: string;
    role?: string;
    roles?: string[];
}

export const userAdminService = {
    /**
     * Összes felhasználó lekérése (GET /api/user/all).
     */
    async getAllUsers(): Promise<AdminUserDto[]> {
        const response = await request<AdminUserDto[]>('/api/user/all', {
            method: 'GET',
            credentials: 'include',
        });

        if (Array.isArray(response)) {
            return response;
        }
        if (response && response.success && Array.isArray(response.data)) {
            return response.data;
        }

        throw new Error(extractErrorMessage(response, 'Nem sikerült betölteni a felhasználókat.'));
    },

    /**
     * Felhasználó szerepkörének módosítása (PATCH /api/user/{id}/role).
     */
    async updateUserRole(userId: number, role: UserRole): Promise<void> {
        const response = await request<void>(`/api/user/${userId}/role?role=${encodeURIComponent(role)}`, {
            method: 'PATCH',
            credentials: 'include',
            body: JSON.stringify({ role }),
        });

        if (response && 'success' in response && !response.success) {
            throw new Error(extractErrorMessage(response, 'Nem sikerült módosítani a szerepkört.'));
        }
    },

    /**
     * Felhasználó törlése (DELETE /api/user/{id}).
     */
    async deleteUser(userId: number): Promise<void> {
        const response = await request<void>(`/api/user/${userId}`, {
            method: 'DELETE',
            credentials: 'include',
        });

        if (response && 'success' in response && !response.success) {
            throw new Error(extractErrorMessage(response, 'Nem sikerült törölni a felhasználót.'));
        }
    },
};