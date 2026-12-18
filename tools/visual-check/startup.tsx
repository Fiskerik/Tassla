import { createRoot } from 'react-dom/client';
import { StartupLoading } from '../../src/startup/StartupLoading';

const root = createRoot(document.getElementById('root')!);
function render() {
  const stage = location.hash.slice(1);
  root.render(stage === 'ready' ? <div>Hem</div> :
    <StartupLoading stage={stage === 'dogs' || stage === 'finishing' ? stage : 'launch'} />);
}
window.addEventListener('hashchange', render);
render();
