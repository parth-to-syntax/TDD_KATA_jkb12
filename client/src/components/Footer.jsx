import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-[#272B30] bg-[#14171A] py-10 text-sm text-[#B9C0B5]">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex flex-col gap-2">
          <BrandLogo />
          <p className="text-xs text-[#8C938B]">
            Curated concerts, theatre, sports, and cultural gatherings.
          </p>
        </div>

        <p className="text-xs text-[#8C938B]">
          &copy; {new Date().getFullYear()} Ovation Ticketing. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
