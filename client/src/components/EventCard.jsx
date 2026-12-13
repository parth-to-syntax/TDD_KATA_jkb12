import { ArrowRight, Calendar, MapPin } from 'lucide-react';
import {
  FALLBACK_EVENT_IMAGE,
  formatEventDate,
  formatEventPrice,
  getEventImage,
} from '../lib/eventMedia';
import { cn } from '../lib/utils';
import { TiltCard } from './TiltCard';
import { Button } from './ui/Button';

export function EventCard({ event, featured = false, onSelect }) {
  const isSoldOut = Number(event.available_seats) <= 0;
  const isLowSeats = !isSoldOut && Number(event.available_seats) <= 20;
  const imageSrc = getEventImage(event.category);
  const formattedDate = formatEventDate(event.event_datetime);
  const formattedPrice = formatEventPrice(event.price);

  function handleImageError(e) {
    if (e.currentTarget.src !== FALLBACK_EVENT_IMAGE) {
      e.currentTarget.src = FALLBACK_EVENT_IMAGE;
    }
  }

  function handleCardClick() {
    if (!isSoldOut && onSelect) {
      onSelect(event);
    }
  }

  if (featured) {
    return (
      <TiltCard maxTilt={2.5}>
        <article
          onClick={handleCardClick}
          className={cn(
            'group grid overflow-hidden rounded-3xl border border-[#2A2F35] bg-[#1E2226] lg:grid-cols-12 shadow-2xl shadow-black/40 transition-colors hover:border-[#3A4048]',
            !isSoldOut && 'cursor-pointer'
          )}
        >
          <div className="relative aspect-[16/10] lg:aspect-auto lg:col-span-7 lg:min-h-[340px] overflow-hidden">
            <img
              src={imageSrc}
              alt={`${event.name} at ${event.venue}`}
              onError={handleImageError}
              className={cn(
                'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105',
                isSoldOut && 'grayscale-[45%] opacity-75'
              )}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#171A1D]/80 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-[#1E2226]/35" />
            <span className="absolute left-5 top-5 rounded-full bg-[#171A1D]/85 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#D7B56D] backdrop-blur-sm">
              Featured · {event.category}
            </span>
            {isSoldOut && (
              <span className="absolute right-5 top-5 rounded-full bg-[#171A1D]/90 border border-[#E66A3D]/50 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#E66A3D]">
                Sold Out
              </span>
            )}
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#B9C0B5]">
                <span className="inline-flex items-center gap-1.5">
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full',
                      isSoldOut
                        ? 'bg-[#6C737A]'
                        : isLowSeats
                        ? 'bg-[#E66A3D]'
                        : 'bg-[#B9C0B5]'
                    )}
                  />
                  {isSoldOut
                    ? 'Sold Out'
                    : `${event.available_seats} of ${event.total_seats} seats left`}
                </span>
                <span className="text-lg font-bold text-[#F4EFE6]">
                  {formattedPrice}
                </span>
              </div>

              <h3 className="mt-4 text-2xl font-bold leading-snug text-[#F4EFE6] sm:text-3xl">
                {event.name}
              </h3>

              <div className="mt-6 space-y-2.5 text-sm text-[#B9C0B5]">
                <p className="flex items-center gap-2.5">
                  <Calendar className="h-4 w-4 shrink-0 text-[#D7B56D]" />
                  <span>{formattedDate}</span>
                </p>
                <p className="flex items-center gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 text-[#D7B56D]" />
                  <span>{event.venue}</span>
                </p>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#2A2F35]">
              <Button
                disabled={isSoldOut}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect?.(event);
                }}
                className="w-full"
                size="lg"
              >
                {isSoldOut ? 'Sold Out' : 'Reserve Seats'}
                {!isSoldOut && <ArrowRight className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </article>
      </TiltCard>
    );
  }

  return (
    <TiltCard maxTilt={3.5} className="h-full">
      <article
        onClick={handleCardClick}
        className={cn(
          'group flex h-full flex-col overflow-hidden rounded-2xl border border-[#2A2F35] bg-[#1E2226] shadow-xl shadow-black/30 transition-colors hover:border-[#3A4048]',
          !isSoldOut && 'cursor-pointer'
        )}
      >
        <div className="relative aspect-[16/10] w-full overflow-hidden">
          <img
            src={imageSrc}
            alt={`${event.name} at ${event.venue}`}
            loading="lazy"
            onError={handleImageError}
            className={cn(
              'h-full w-full object-cover transition-transform duration-500 group-hover:scale-105',
              isSoldOut && 'grayscale-[45%] opacity-75'
            )}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1E2226] via-transparent to-transparent" />
          <span className="absolute left-4 top-4 rounded-full bg-[#171A1D]/85 px-3 py-1 text-xs font-semibold text-[#F4EFE6] backdrop-blur-sm">
            {event.category}
          </span>
          <span className="absolute right-4 top-4 rounded-full bg-[#171A1D]/85 px-3 py-1 text-xs font-bold text-[#D7B56D] backdrop-blur-sm">
            {formattedPrice}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-6">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#B9C0B5]">
              <span className="inline-flex items-center gap-2">
                <span
                  className={cn(
                    'h-2 w-2 rounded-full',
                    isSoldOut
                      ? 'bg-[#6C737A]'
                      : isLowSeats
                      ? 'bg-[#E66A3D]'
                      : 'bg-[#B9C0B5]'
                  )}
                />
                {isSoldOut
                  ? 'Sold Out'
                  : `${event.available_seats} seats left`}
              </span>
              {isSoldOut && (
                <span className="rounded-md bg-[#E66A3D]/15 px-2 py-0.5 text-[11px] font-semibold text-[#E66A3D]">
                  Unavailable
                </span>
              )}
            </div>

            <h3 className="mt-2.5 text-xl font-bold text-[#F4EFE6] line-clamp-2">
              {event.name}
            </h3>

            <div className="mt-4 space-y-1.5 text-xs text-[#B9C0B5]">
              <p className="flex items-center gap-2">
                <Calendar className="h-3.5 w-3.5 shrink-0 text-[#D7B56D]" />
                <span>{formattedDate}</span>
              </p>
              <p className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D7B56D]" />
                <span className="truncate">{event.venue}</span>
              </p>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#2A2F35]">
            <Button
              variant={isSoldOut ? 'outline' : 'secondary'}
              disabled={isSoldOut}
              onClick={(e) => {
                e.stopPropagation();
                onSelect?.(event);
              }}
              className="w-full"
            >
              {isSoldOut ? 'Sold Out' : 'Reserve Seats'}
              {!isSoldOut && <ArrowRight className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
