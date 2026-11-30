import { publicPath } from '../lib/public-path';
import Image from 'next/image';

export function Brand({
  compact = false,
  priority = false,
  logoUrl,
  name,
}: {
  compact?: boolean;
  priority?: boolean;
  logoUrl?: string;
  name?: string;
}) {
  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={publicPath(logoUrl)}
        alt={name || 'Ocean Trims'}
        className={`block w-auto object-contain ${compact ? 'h-10' : 'h-14 sm:h-16'}`}
      />
    );
  }
  return (
    <span className={`inline-flex max-w-full items-center justify-center ${compact ? 'gap-2.5' : 'gap-3.5 sm:gap-5'}`}>
      <Image
        src={publicPath("/assets/oceantrims-symbol.png")}
        width={526}
        height={479}
        alt=""
        priority={priority}
        sizes={compact ? '44px' : '(max-width: 640px) 58px, 84px'}
        className={`block shrink-0 object-contain brightness-[1.04] contrast-[1.05] mix-blend-multiply ${compact ? 'h-10 w-auto' : 'h-14 w-auto sm:h-19'}`}
      />
      <Image
        src={publicPath("/assets/oceantrims-wordmark.png")}
        width={1080}
        height={181}
        alt="Ocean Trims — Apparel & Textile Accessories"
        priority={priority}
        sizes={compact ? '168px' : '(max-width: 640px) 220px, 330px'}
        className={`block min-w-0 object-contain brightness-[1.04] contrast-[1.05] mix-blend-multiply ${compact ? 'h-7 w-auto -translate-y-[1px]' : 'h-9 w-auto -translate-y-[2px] sm:h-12'}`}
      />
    </span>
  );
}
