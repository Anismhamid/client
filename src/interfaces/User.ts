// ===============================
// User Types
// ===============================

export type UserRole = 'Client' | 'Admin' | 'Moderator';

export type AccountStatus = 'active' | 'disabled';

export type Gender = 'male' | 'female' | 'other';

// ===============================
// Shared Types
// ===============================

export interface UserName {
    first: string;
    last: string;
}

export interface UserPhone {
    phone_1: string;
    phone_2: string;
}

export interface UserAddress {
    city: string;
    street: string;
    houseNumber?: string;
}

export interface UserImage {
    url?: string;
    alt?: string;
}

// ===============================
// Register Request
// ===============================

export interface UserRegister {
    name: UserName;

    phone: UserPhone;

    address: UserAddress;

    email: string;

    personalEmail: string;
    emailVerified?: boolean;
    googleId?: string;
    recoveryEmail?: string;
    recoveryEmailVerified?: boolean;
    privacy?: {
        showPhoneOnProfile?: boolean;
        showEmailOnProfile?: boolean;
    };
    notificationPreferences?: {
        emailMessages?: boolean;
        emailOffers?: boolean;
        emailPromotions?: boolean;
    };

    password: string;

    gender: Gender;

    slug: string;

    image?: UserImage;

    terms: boolean;
}

// ===============================
// Edit Profile
// ===============================

export interface EditUserProfile {
    name: UserName;

    phone: UserPhone;

    address: UserAddress;
    personalEmail: string;

    gender: Gender;

    image?: UserImage;
}

// ===============================
// Login
// ===============================

export interface UserLogin {
    email: string;
    password: string;
}

// ===============================
// User returned from Backend
// ===============================

// interfaces/User.ts
export interface User {
    _id: string;

    role: UserRole;

    name: UserName;
    phone: UserPhone;
    address: UserAddress;
    email: string;

    personalEmail?: string;

    gender: Gender;

    slug: string;

    image: UserImage;

    status?: boolean;

    accountStatus: AccountStatus;

    permissions: UserPermissions;

    createdAt: string | number | Date;
    updatedAt: string | number | Date;

    lastActivity?: string | number | Date | null; // ← اختياري
}

// ===============================
// Permissions
// ===============================

export interface UserPermissions {
    canLogin: boolean;
    canCreatePosts: boolean;
    canSendMessages: boolean;
    canSendOffers: boolean;
    canUseAccount: boolean;
    canAccessExistingData: boolean;

    // Staff (granular moderator) permissions.
    // Optional: older accounts may not have them stored yet;
    // treat a missing value as false. Admins hold all of
    // them implicitly, regardless of the stored values.
    canViewMessages?: boolean;
    canViewMessageAuditLogs?: boolean;
    canManageReports?: boolean;
    canDeleteReports?: boolean;
    canReviewPosts?: boolean;
    canManageUsers?: boolean;
    canManageRoles?: boolean;
    canViewPayments?: boolean;
    canManageBlog?: boolean;
    canSendBroadcast?: boolean;
    canExportData?: boolean;
}
