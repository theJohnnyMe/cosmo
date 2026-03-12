import { docsBaseURL } from '@/lib/constants';
import { cn } from '@/lib/utils';
import { CaretSortIcon, Cross2Icon, HamburgerMenuIcon } from '@radix-ui/react-icons';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { UserContext } from '../app-provider';
import { Logo } from '../logo';
import { Separator } from '../ui/separator';
import { UserMenu, UserMenuMobile } from '../user-menu';
import { LayoutProps } from './layout';
import { useCheckUserAccess } from '@/hooks/use-check-user-access';
import { useUser } from '@/hooks/use-user';
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip';
import { FiHelpCircle } from 'react-icons/fi';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import NewFeaturesPopup from '../dashboard/NewFeaturesPopup';

export type NavLink = {
  title: ReactNode;
  className?: string;
  href: string;
  matchExact?: boolean;
  icon: ReactNode;
  separator?: boolean;
};

const isActive = (path: string, currentPath: string, exact = true) => {
  return path === '/' || exact ? path === currentPath : currentPath.match(path);
};

const MOBILE_NAV_ID = 'mobile-nav-panel';

const MobileNav = () => {
  const user = useUser();
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    firstLinkRef.current?.focus();
  }, []);

  return (
    <div
      id={MOBILE_NAV_ID}
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
      className={cn(
        'fixed inset-0 top-28 z-50 grid h-[calc(100vh-112px)] grid-flow-row auto-rows-max overflow-auto border-t bg-popover shadow-md animate-in slide-in-from-bottom-64 lg:hidden',
      )}
    >
      <div className="relative z-20 grid gap-6 rounded-md p-4 text-popover-foreground">
        <nav
          className="grid grid-flow-row auto-rows-max items-center justify-center space-y-2 text-center text-sm"
          aria-label="Mobile menu"
        >
          <Link ref={firstLinkRef} href="/account/invitations" className="flex items-center justify-center gap-x-2">
            Invitations
            {user?.invitations?.length && (
              <div className="relative">
                <div aria-hidden="true" className="absolute h-2 w-2 animate-ping rounded-full bg-blue-400" />
                <div aria-hidden="true" className="h-2 w-2 rounded-full bg-blue-400" />
              </div>
            )}
          </Link>

          <Link
            href={docsBaseURL}
            className="flex items-center text-sm font-medium text-foreground/80 transition-colors hover:text-foreground"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Documentation (opens in new tab)"
          >
            Documentation
          </Link>
        </nav>
        <UserMenuMobile />
      </div>
    </div>
  );
};

const Organizations = () => {
  const user = useContext(UserContext);
  const router = useRouter();
  const checkUserAccess = useCheckUserAccess();
  const isAdminOrDeveloper = checkUserAccess({ rolesToBe: ['organization-admin', 'organization-developer'] });
  const pathSegments = router.pathname.substring(1).split('/');
  const isOrganizationRoot = pathSegments.length === 2;

  if (!user?.currentOrganization) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={user.currentOrganization.name}
        className="flex h-8 w-auto flex-1 items-center gap-x-2 rounded-md border-0 bg-transparent px-2 shadow-none outline-none ring-pink-600/50 data-[state=open]:bg-primary/20 hover:bg-primary/10 hover:text-accent-foreground focus-visible:ring-2"
      >
        <DropdownMenuLabel className="flex flex-1 truncate px-0 font-medium">
          {user.currentOrganization.name}
        </DropdownMenuLabel>
        <CaretSortIcon className="h-4 w-4 opacity-50" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-[240px]">
        <DropdownMenuRadioGroup
          value={user.currentOrganization.slug}
          onValueChange={(orgSlug) => {
            const currentOrg = user.organizations.find((org) => org.slug === orgSlug);
            if (currentOrg) {
              router.replace({
                pathname:
                  isOrganizationRoot &&
                  pathSegments[0]?.toLowerCase() !== 'account' &&
                  pathSegments[1]?.toLowerCase() !== 'invitations'
                    ? `/[organizationSlug]/${pathSegments[1]}`
                    : `/[organizationSlug]`,
                query: {
                  organizationSlug: currentOrg.slug,
                },
              });
            }
          }}
        >
          {user?.organizations?.map(({ name, slug }) => {
            return (
              <DropdownMenuRadioItem className="gap-x-2 pl-2" key={slug} value={slug}>
                <span className="w-full">{name}</span>
              </DropdownMenuRadioItem>
            );
          })}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        {isAdminOrDeveloper && (
          <Link href={`/${user.currentOrganization.slug}/settings`}>
            <DropdownMenuItem>Organization settings</DropdownMenuItem>
          </Link>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/create">Create a new organization</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

interface SideNavLayoutProps extends LayoutProps {
  links?: Partial<NavLink>[];
  isBannerDisplayed?: boolean;
  /** Footer nav items (section headers + links), rendered with the same logic as the main nav. */
  footerLinks?: Partial<NavLink>[];
}

export const SideNav = (props: SideNavLayoutProps) => {
  const router = useRouter();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const user = useUser();
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!showMobileMenu) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowMobileMenu(false);
        mobileMenuButtonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [showMobileMenu]);

  return (
    <div className="lg:grid lg:grid-cols-[auto_1fr] lg:divide-x">
      <aside
        aria-label="Sidebar"
        className={cn('relative z-40 flex min-w-[210px] flex-shrink-0 flex-col bg-background pt-4 lg:px-3 lg:pb-4', {
          'lg:h-[calc(100vh-32px)]': props.isBannerDisplayed,
          'lg:h-screen': !props.isBannerDisplayed,
        })}
      >
        <div className="flex min-h-0 flex-1 flex-col gap-y-4 px-4 lg:gap-y-6 lg:px-0">
          <div className="flex items-center justify-between gap-x-4">
            <div className="flex w-full items-center space-x-2">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Link
                    className="outline-none ring-pink-600/50 focus-visible:ring-2"
                    href={user?.currentOrganization ? `/${user.currentOrganization.slug}` : `/`}
                    aria-label="All Federated Graphs, home"
                  >
                    <Logo />
                  </Link>
                </TooltipTrigger>
                <TooltipContent>All Federated Graphs</TooltipContent>
              </Tooltip>

              <UserMenu />

              <Organizations />
            </div>

            <button
              ref={mobileMenuButtonRef}
              type="button"
              className="flex items-center space-x-2 lg:hidden"
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              aria-label={showMobileMenu ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={showMobileMenu}
              aria-controls={MOBILE_NAV_ID}
            >
              {showMobileMenu ? (
                <Cross2Icon className="h-5 w-5" aria-hidden />
              ) : (
                <HamburgerMenuIcon className="h-5 w-5" aria-hidden />
              )}
            </button>
            {showMobileMenu && <MobileNav />}
          </div>
          <nav
            className="-mx-0.5 flex items-center space-y-1 overflow-x-auto px-0.5 pb-1 scrollbar-none lg:block lg:overflow-y-auto lg:overflow-x-visible lg:scrollbar-thin"
            aria-label="Primary"
          >
            {props.links?.map((item, index) => {
              if (!item) return null;

              const isCurrent =
                item.href && isActive(encodeURI(item.href.split('?')[0]), router.asPath.split('?')[0], item.matchExact);

              return (
                <div key={index}>
                  {item.href ? (
                    <Link
                      key={index}
                      href={item.href}
                      className={cn(
                        'group z-50 flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium outline-none ring-pink-600/50 hover:bg-primary/10 hover:text-accent-foreground focus-visible:ring-2',
                        isCurrent ? 'bg-primary/20' : 'transparent',
                      )}
                      style={{ zIndex: 50 }}
                      aria-current={isCurrent ? 'page' : undefined}
                    >
                      {item.icon}

                      <span className={cn('whitespace-nowrap', item.className)}>{item.title}</span>
                    </Link>
                  ) : (
                    <h4 className="letter-spacing-0-1 hidden px-1 pb-1 pt-4 text-xs text-muted-foreground lg:block">
                      {item.title}
                    </h4>
                  )}
                  {item.separator && <Separator orientation="horizontal" className="my-3 hidden lg:block" />}
                </div>
              );
            })}
          </nav>
        </div>

        <nav className="hidden flex-col gap-1 border-t pt-2 lg:flex" aria-label="Secondary">
          {props.footerLinks?.map((item, index) => {
            if (!item) return null;
            const isCurrent =
              item.href &&
              isActive(encodeURI(item.href.split('?')[0]), router.asPath.split('?')[0], item.matchExact ?? true);
            return (
              <div key={index}>
                {item.href ? (
                  <Link
                    href={item.href}
                    className={cn(
                      'group flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium outline-none ring-pink-600/50 hover:bg-primary/10 hover:text-accent-foreground focus-visible:ring-2',
                      isCurrent ? 'bg-primary/10' : 'transparent',
                    )}
                    aria-current={isCurrent ? 'page' : undefined}
                  >
                    {item.icon}
                    <span className={cn('whitespace-nowrap', item.className)}>{item.title}</span>
                  </Link>
                ) : (
                  <h4 className="px-1 pb-1 pt-3 text-xs text-muted-foreground">{item.title}</h4>
                )}
              </div>
            );
          })}
          <div className="flex items-center justify-between space-x-2 pt-2">
            <Link
              href={docsBaseURL}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm outline-none ring-pink-600/50 hover:bg-primary/10 hover:text-accent-foreground focus-visible:ring-2"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Documentation (opens in new tab)"
            >
              <FiHelpCircle />
              Documentation
            </Link>
          </div>
        </nav>
        <div className="absolute bottom-3 left-3 z-50 hidden lg:block">
          <NewFeaturesPopup />
        </div>
      </aside>
    </div>
  );
};
