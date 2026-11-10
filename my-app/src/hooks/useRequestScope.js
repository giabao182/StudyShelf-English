import { useCallback, useEffect, useRef } from 'react';
import { useStore } from 'react-redux';

// Returning to the same URL creates a new scope too: A -> B -> A must not revive A's old work.
export default function useRequestScope(user, target) {
    const store = useStore();
    const scopeKey = JSON.stringify([user?.id, user?.access_token, target]);
    const current = useRef(null);
    if (!current.current || current.current.key !== scopeKey) {
        current.current = { key: scopeKey, userId: user?.id, token: user?.access_token, active: true };
    }
    useEffect(() => {
        current.current.active = true;
        return () => { current.current.active = false; };
    }, []);
    const capture = useCallback(() => current.current, []);
    const isCurrent = useCallback(scope => {
        const latest = store.getState().user;
        return current.current === scope && scope.active
            && latest?.id === scope.userId && latest?.access_token === scope.token;
    }, [store]);
    return { scopeKey, capture, isCurrent };
}
