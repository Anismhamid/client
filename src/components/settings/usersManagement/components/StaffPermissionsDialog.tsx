import { FunctionComponent, useEffect, useState } from 'react';

import {
    Alert,
    Box,
    Button,
    Dialog,
    DialogActions,
    DialogContent,
    DialogTitle,
    Divider,
    Stack,
    Switch,
    Typography,
} from '@mui/material';

import RoleType from '../../../../interfaces/UserType';
import { User } from '../../../../interfaces/User';
import { StaffPermission } from '../../../../services/usersServices';

// ============================================
// Staff permission fields (Arabic labels,
// matching the direct-Arabic style of UsersTable)
// ============================================

const STAFF_PERMISSION_FIELDS: {
    key: StaffPermission;
    label: string;
    description: string;
}[] = [
    {
        key: 'canReviewPosts',
        label: 'مراجعة الإعلانات',
        description: 'قبول أو رفض الإعلانات المعلّقة للمراجعة',
    },
    {
        key: 'canManageUsers',
        label: 'إدارة المستخدمين',
        description: 'عرض قائمة المستخدمين وإدارتها',
    },
    {
        key: 'canManageRoles',
        label: 'إدارة الأدوار',
        description: 'تغيير أدوار المستخدمين (مستخدم / مشرف)',
    },
    {
        key: 'canManageReports',
        label: 'إدارة التقارير',
        description: 'عرض تقارير المستخدمين ومعالجتها',
    },
    {
        key: 'canDeleteReports',
        label: 'حذف التقارير',
        description: 'حذف التقارير المعلّقة مع ذكر السبب',
    },
    {
        key: 'canViewMessages',
        label: 'التحقيق بالرسائل',
        description: 'الاطّلاع على رسائل المستخدمين عند التحقيق ببلاغ',
    },
    {
        key: 'canViewMessageAuditLogs',
        label: 'سجل تدقيق الرسائل',
        description: 'عرض سجل عمليات التحقيق بالرسائل',
    },
    {
        key: 'canSendBroadcast',
        label: 'إرسال الإشعارات العامة',
        description: 'إرسال إشعارات بثّ لجميع المستخدمين',
    },
    {
        key: 'canManageBlog',
        label: 'إدارة المدونة والوظائف',
        description: 'إدارة مقالات المدونة وإعلانات الوظائف',
    },
    {
        key: 'canViewPayments',
        label: 'عرض المدفوعات',
        description: 'الاطّلاع على مدفوعات ترويج الإعلانات',
    },
    {
        key: 'canExportData',
        label: 'تصدير البيانات',
        description: 'تصدير بيانات الإدارة',
    },
];

interface StaffPermissionsDialogProps {
    user: User | null;
    /** Only an Admin may grant/revoke staff permissions. */
    canEdit: boolean;
    onClose: () => void;
    onStaffPermissionChange: (
        userId: string,
        permission: StaffPermission,
        enabled: boolean,
    ) => Promise<boolean>;
}

const StaffPermissionsDialog: FunctionComponent<
    StaffPermissionsDialogProps
> = ({ user, canEdit, onClose, onStaffPermissionChange }) => {
    const [values, setValues] = useState<
        Partial<Record<StaffPermission, boolean>>
    >({});
    const [savingKey, setSavingKey] = useState<StaffPermission | null>(
        null,
    );

    // Sync local toggle state whenever another user is opened
    // (or the parent refreshes this user's permissions).
    useEffect(() => {
        if (!user) return;
        const next: Partial<Record<StaffPermission, boolean>> = {};
        for (const field of STAFF_PERMISSION_FIELDS) {
            next[field.key] = user.permissions?.[field.key] ?? false;
        }
        setValues(next);
    }, [user]);

    if (!user) return null;

    const isAdmin = user.role === RoleType.Admin;

    const handleToggle = async (
        permission: StaffPermission,
        enabled: boolean,
    ) => {
        setValues((prev) => ({ ...prev, [permission]: enabled }));
        setSavingKey(permission);

        const ok = await onStaffPermissionChange(
            user._id,
            permission,
            enabled,
        );

        if (!ok) {
            // Revert the toggle when the server rejects the change.
            setValues((prev) => ({ ...prev, [permission]: !enabled }));
        }
        setSavingKey(null);
    };

    return (
        <Dialog open onClose={onClose} fullWidth maxWidth='sm'>
            <DialogTitle sx={{ fontWeight: 800 }}>
                صلاحيات المشرف — {user.name.first} {user.name.last}
            </DialogTitle>

            <DialogContent dividers>
                {isAdmin ? (
                    <Alert severity='info'>
                        هذا المستخدم مدير (Admin)، وصلاحياته كاملة
                        وضمنية — لا حاجة لمنحه صلاحيات إضافية.
                    </Alert>
                ) : (
                    <Stack spacing={0}>
                        {!canEdit && (
                            <Alert severity='warning' sx={{ mb: 2 }}>
                                منح صلاحيات المشرفين متاح للمدير
                                (Admin) فقط، لذلك المفاتيح معطّلة.
                            </Alert>
                        )}

                        {STAFF_PERMISSION_FIELDS.map((field, index) => (
                            <Box key={field.key}>
                                {index > 0 && <Divider />}
                                <Stack
                                    direction='row'
                                    alignItems='center'
                                    justifyContent='space-between'
                                    spacing={2}
                                    sx={{ py: 1.25 }}
                                >
                                    <Box sx={{ minWidth: 0 }}>
                                        <Typography
                                            variant='body2'
                                            fontWeight={700}
                                        >
                                            {field.label}
                                        </Typography>
                                        <Typography
                                            variant='caption'
                                            color='text.secondary'
                                        >
                                            {field.description}
                                        </Typography>
                                    </Box>

                                    <Switch
                                        checked={values[field.key] ?? false}
                                        disabled={
                                            !canEdit ||
                                            savingKey === field.key
                                        }
                                        onChange={(event) =>
                                            handleToggle(
                                                field.key,
                                                event.target.checked,
                                            )
                                        }
                                        inputProps={{
                                            'aria-label': field.label,
                                        }}
                                    />
                                </Stack>
                            </Box>
                        ))}
                    </Stack>
                )}
            </DialogContent>

            <DialogActions>
                <Button onClick={onClose}>إغلاق</Button>
            </DialogActions>
        </Dialog>
    );
};

export default StaffPermissionsDialog;
