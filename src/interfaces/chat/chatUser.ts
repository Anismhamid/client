export interface BaseUser {
    _id?: string;
    name?: {
        first?: string;
        last?: string;
    };
    email?: string;
    role?: string;
    image?: { url: string; alt: string };
    status?: boolean;
    online?: boolean;
    lastSeen?: string | null;
    slug?: string;
}

export interface MessagePostCard {
    postId?: string;
    title?: string;
    category?: string;
    price?: number;
    priceFrom?: number;
    priceTo?: number;
    imageUrl?: string;
    urlPath?: string;
}

export interface BaseMessage {
    _id: string;
    message?: string;

    from?: BaseUser;

    to?: BaseUser;

    createdAt: Date | string;
    updatedAt?: Date | string;

    warning?: boolean;
    isImportant?: boolean;

    replyTo?: BaseMessage | null;

    tempId?: string;
    clientMessageId?: string;

    fileUrl?: string;
    fileType?: string;

    postCard?: MessagePostCard;
}
