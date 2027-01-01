import { FunctionComponent, Suspense, lazy, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUser } from '../../hooks/useUSer';
import { path } from '../../routes/routes';
import { OPEN_CREATE_POST_EVENT } from '../../helpers/openCreatePost';

// The publish modal (formik + yup + framer-motion) loads only when
// the user first asks to publish, from any surface.
const AddProductModal = lazy(
    () => import('./addAndUpdateProduct/CreatePostModal'),
);

/**
 * Owns the create-listing modal for the whole app. Replaces the old
 * gear SpeedDial, which hid publishing (and admin shortcuts) behind
 * an unlabelled floating button.
 */
const CreatePostHost: FunctionComponent = () => {
    const [open, setOpen] = useState(false);
    const [mounted, setMounted] = useState(false);
    const { isLoggedIn } = useUser();
    const navigate = useNavigate();
    const { pathname } = useLocation();

    useEffect(() => {
        const handler = () => {
            if (!isLoggedIn) {
                navigate(path.Login, { state: { from: pathname } });
                return;
            }
            setMounted(true);
            setOpen(true);
        };
        window.addEventListener(OPEN_CREATE_POST_EVENT, handler);
        return () =>
            window.removeEventListener(OPEN_CREATE_POST_EVENT, handler);
    }, [isLoggedIn, navigate, pathname]);

    if (!mounted) return null;

    return (
        <Suspense fallback={null}>
            <AddProductModal show={open} onHide={() => setOpen(false)} />
        </Suspense>
    );
};

export default CreatePostHost;
