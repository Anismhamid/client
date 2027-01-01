/**
 * Single entry point for publishing a listing. The bottom bar, the
 * desktop navbar publish button and any other surface dispatch this
 * event; CreatePostHost (mounted once in App) owns the modal.
 * Guests are sent to login by the host.
 */
export const OPEN_CREATE_POST_EVENT = 'safqa:open-create-post';

export const openCreatePost = () => {
    window.dispatchEvent(new CustomEvent(OPEN_CREATE_POST_EVENT));
};
