import { FunctionComponent } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { path } from '../../../routes/routes';

/**
 * /chat and /chat/:userId entry point (message-notification destination).
 *
 * Previously this rendered <ChatBox> with the signed-in user cast to a
 * message object, so `user.to._id` was undefined and the page crashed.
 * The real conversation UI is the messages page + floating chat window,
 * so redirect there, carrying the other user's id when present.
 */
const ChatBoxWrapper: FunctionComponent = () => {
    const { userId: paramUserId } = useParams();
    const [searchParams] = useSearchParams();

    const userId =
        paramUserId ??
        searchParams.get('userId') ??
        searchParams.get('chatId');

    return (
        <Navigate
            to={
                userId
                    ? `${path.MessagesPage}?userId=${encodeURIComponent(userId)}`
                    : path.MessagesPage
            }
            replace
        />
    );
};

export default ChatBoxWrapper;
