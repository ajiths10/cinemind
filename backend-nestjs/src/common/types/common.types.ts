export type AppDeployServerType = 'local' | 'staging' | 'production';

export const CommonStatusEnum = {
    ACTIVE: 'active',
    DISABLED: 'disabled',
    DELETED: 'deleted',
} as const;

export type CommonStatusTypes = (typeof CommonStatusEnum)[keyof typeof CommonStatusEnum];
