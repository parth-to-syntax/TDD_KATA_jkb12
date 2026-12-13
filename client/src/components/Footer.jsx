import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-[#292929] bg-[#0D0D0D] py-10 text-sm text-[#929292]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-2">
          <BrandLogo />
          <p className="text-xs text-[#929292]">
            Curated concerts, theatre, sports, and cultural gatherings.
          </p>
        </div>

        <p className="text-xs text-[#929292]">
          &copy; {new Date().getFullYear()} KATA Ticketing. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
