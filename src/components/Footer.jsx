import { ArrowUp } from 'lucide-react';
import { useMagnetic } from '../animations/gsapAnimations';
import { goTo } from '../lib/navigation';
import { profile } from '../data/profile';

export default function Footer() {
  const magnet = useMagnetic(0.3);
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} {profile.name}, {profile.location}</p>
      <div ref={magnet}>
        <button type="button" onClick={() => goTo('top', profile.name)}>Back to top <ArrowUp size={18} aria-hidden="true" /></button>
      </div>
    </footer>
  );
}
