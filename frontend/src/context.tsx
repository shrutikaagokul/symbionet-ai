import { createContext, useContext } from 'react';
import { QueryClient, useQuery } from '@tanstack/react-query';
import { api } from './api';

export type Row = Record<string, any>;
export const qc = new QueryClient({ defaultOptions: { queries: { retry: 1, staleTime: 15000, refetchOnWindowFocus: false } } });
export const Context = createContext<{
    user: Row;
    lang: string;
    t: (s: string) => string;
    setLang?: (next: string) => void;
}>({ user: {}, lang: 'en', t: s => s });
export const useApp = () => useContext(Context);
export const useData = (path: string) => useQuery({ queryKey: [path], queryFn: () => api(path) });
