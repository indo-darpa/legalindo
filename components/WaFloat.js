import { WA_DEFAULT } from '@/lib/whatsapp';
import { WhatsAppIcon } from './Icons';

export default function WaFloat() {
  return (
    <a className="wa-float" href={WA_DEFAULT} target="_blank" rel="noopener noreferrer" aria-label="Chat WhatsApp Admin Legalindo">
      <WhatsAppIcon />
    </a>
  );
}
