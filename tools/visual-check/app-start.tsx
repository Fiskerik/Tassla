// Synthetic boundaries for AppFlow. The actual startup animation, clock, buttons and routing run unchanged.
import { createRoot } from 'react-dom/client';
import { AppFlow } from '../../src/features/home/AppFlow';

const params = new URLSearchParams(location.search);
const root = createRoot(document.getElementById('root')!);
let icons = params.get('icons') ?? 'ready';
let status = params.get('initial') ?? 'loading';
let owner = 'first';
let generation = 0;
const client = {};
const pendingDogs: Array<{ resolve: (dogs: { id: string }[]) => void; reject: () => void }> = [];

export const DEV_PREVIEW_ENABLED = false;
export const getInitialURL = async () => null;
export const addEventListener = () => ({ remove() {} });
export const captureSecureKennelJoinUrl = async () => {};
export const cleanupStalePassportFiles = () => {};
export const DevelopmentPreview = () => null;
export const createAnalyticsService = () => { throw Error('Unexpected analytics'); };
export const SignInScreen = () => <div>Logga in</div>;
export const ProfileScreen = () => <div>Skapa profil</div>;
export const ProductWorkspace = ({ dog }: { dog: { id: string } }) => <div>Hem {dog.id}</div>;
export function useFonts() {
  return [icons === 'ready', icons === 'error' ? new Error('test font error') : null];
}
export function useAuth() {
  return {
    status, client, accountGeneration: generation,
    session: status === 'signedIn' ? { user: { id: owner } } : null,
    isCurrentAccount: (id: string, version: number) => id === owner && version === generation,
  };
}
export function fetchOwnedDogs() {
  return new Promise((resolve, reject) => pendingDogs.push({ resolve, reject }));
}

Object.assign(window, {
  pendingDogs,
  finishIcons() {
    icons = 'ready';
    root.render(<AppFlow />);
  },
  changeSession(next: string, id = 'first') {
    status = next;
    owner = id;
    generation++;
    root.render(<AppFlow />);
  },
});
root.render(<AppFlow />);
