
import {
    createContext,
    useContext,
    useEffect,
    useState,
} from "react";
import type { ReactNode, Dispatch, SetStateAction } from "react";
import { getMe } from "../../../api/auth.api";

type User = {
    id: number | string;
    name?: string;
    email?: string;
    roles?: string[];
};

type AuthContextType = {
    user: User | null;
    setUser: Dispatch<SetStateAction<User | null>>;
    loading: boolean;
    loadUser: () => Promise<User | null | undefined>;
};

const AuthContext = createContext<AuthContextType | null>(null);

type AuthProviderProps = {
    children: ReactNode;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const loadUser = async (): Promise<User | null | undefined> => {
        try {
            const res = await getMe();
            setUser(res.data);
            return res.data;
        } catch {
            setUser(null);
            return null;
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUser();
    }, []);

    return (
        <AuthContext.Provider
            value={{ user, setUser, loading, loadUser }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth debe utilizarse dentro de AuthProvider"
        );
    }

    return context;
};
