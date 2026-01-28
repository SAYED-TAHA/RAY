import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface OptimizedLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  prefetch?: boolean;
  replace?: boolean;
  scroll?: boolean;
  onClick?: () => void;
}

export const OptimizedLink: React.FC<OptimizedLinkProps> = ({
  href,
  children,
  className = '',
  prefetch = false,
  replace = false,
  scroll = true,
  onClick
}) => {
  const router = useRouter();

  const handleClick = (e: React.MouseEvent) => {
    if (onClick) {
      onClick();
    }
    
    // For same-page navigation, use router.push for better performance
    if (href.startsWith('#') || href.startsWith('/')) {
      e.preventDefault();
      router.push(href, { scroll });
    }
  };

  return (
    <Link
      href={href}
      className={className}
      prefetch={prefetch}
      replace={replace}
      onClick={handleClick}
    >
      {children}
    </Link>
  );
};

export default OptimizedLink;
