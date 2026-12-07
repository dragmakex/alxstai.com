import type { ReactNode } from 'react';

/** Text link led by a right-pointing arrow. → (U+2192) is in Tisa and has no
 *  emoji form, unlike ↗, which iOS swaps for colour emoji. */
export default function ArrowLink({ href, children, external = false, className }: {
  href: string;
  children: ReactNode;
  external?: boolean;
  className?: string;
}) {
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noopener noreferrer' : undefined}
      className={`font-tisa font-normal text-[#4b5563] underline-offset-4 hover:underline dark:text-[#9ca3af]${className ? ` ${className}` : ''}`}
    >
      <span aria-hidden="true">→</span> {children}
    </a>
  );
}
