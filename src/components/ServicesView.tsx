import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal } from 'lucide-react';
import type { SecurityService, ServiceCategory } from '../types/security';
import { filterServices, formatTurkishCurrency } from '../utils/securityLogic';
import { ServiceIllustration } from './SecurityIllustrations';

interface ServicesViewProps {
  services: SecurityService[];
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onSelectServiceToBook: (service: SecurityService) => void;
  onBack: () => void;
}

const CATEGORIES: ServiceCategory[] = [
  'Tümü',
  'Fiziki',
  'Elektronik',
  'Danışmanlık',
];

export function ServicesView({
  services,
  searchQuery,
  onSearchChange,
  onSelectServiceToBook,
  onBack,
}: ServicesViewProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ServiceCategory>('Tümü');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>(
    'default',
  );
  const [showSortPanel, setShowSortPanel] = useState(false);

  const visibleServices = useMemo(() => {
    const filtered = filterServices(services, searchQuery, selectedCategory);
    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.price - a.price);
    }
    return filtered;
  }, [services, searchQuery, selectedCategory, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header matching Screen 3 */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Ana sayfaya dön"
            className="w-11 h-11 rounded-full bg-white border border-[#E1EEEC] text-[#102325] hover:border-[#149B9B] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#102325] tracking-tight">
              Güvenlik Hizmetleri
            </h1>
            <p className="text-xs text-[#5B6E70]">
              5188 Yetkili Kurumsal Çözümler · {visibleServices.length} hizmet
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowSortPanel((prev) => !prev)}
          aria-expanded={showSortPanel}
          aria-label="Sıralama seçeneklerini aç"
          className="w-11 h-11 rounded-full bg-white border border-[#E1EEEC] text-[#102325] hover:border-[#149B9B] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Search Bar & Optional Sort Row */}
      <div className="space-y-3">
        <div className="relative">
          <label htmlFor="service-search" className="sr-only">
            Güvenlik hizmeti ara
          </label>
          <Search
            className="w-4 h-4 text-[#6D8588] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="service-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Hizmet veya güvenlik paketi ara..."
            className="w-full min-h-[46px] pl-11 pr-4 rounded-2xl bg-white border border-[#E1EEEC] text-sm text-[#102325] placeholder:text-[#7D9396] shadow-xs focus:outline-none focus:border-[#149B9B]"
          />
        </div>

        {showSortPanel && (
          <div className="flex flex-wrap items-center gap-2 p-3 rounded-2xl bg-white border border-[#E1EEEC]">
            <span className="text-xs font-semibold text-[#556E71] mr-1">
              Sırala:
            </span>
            {(
              [
                { key: 'default', label: 'Önerilen' },
                { key: 'price-asc', label: 'Fiyat (Artan)' },
                { key: 'price-desc', label: 'Fiyat (Azalan)' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setSortBy(opt.key)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  sortBy === opt.key
                    ? 'bg-[#149B9B] text-white'
                    : 'bg-[#F0F6F5] text-[#355154] hover:bg-[#E1EEEC]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Interactive Category Filter Buttons */}
      <div
        className="flex items-center gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Hizmet kategorileri"
      >
        {CATEGORIES.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={`min-h-[42px] px-5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#149B9B] text-white shadow-sm'
                  : 'bg-white border border-[#E1EEEC] text-[#415C5F] hover:border-[#149B9B]'
              }`}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Service Cards Grid */}
      {visibleServices.length === 0 ? (
        <div className="rounded-3xl bg-white border border-[#E1EEEC] p-8 text-center">
          <p className="text-base font-semibold text-[#102325]">
            Aramanızla eşleşen hizmet bulunamadı.
          </p>
          <p className="mt-1 text-sm text-[#5B6E70]">
            Farklı bir anahtar kelime deneyin veya kategori filtresini sıfırlayın.
          </p>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              setSelectedCategory('Tümü');
            }}
            className="mt-4 min-h-[44px] px-5 rounded-full bg-[#149B9B] text-white text-sm font-semibold cursor-pointer"
          >
            Filtreleri Temizle
          </button>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
          data-testid="services-grid"
        >
          {visibleServices.map((service) => (
            <article
              key={service.id}
              className="rounded-3xl bg-white border border-[#E1EEEC] p-4 sm:p-5 shadow-[0_10px_28px_rgba(16,35,37,0.04)] flex flex-col justify-between gap-4 hover:border-[#B6DFDD] transition-colors"
            >
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-[#F4F8F7] flex items-center justify-center shrink-0">
                  <ServiceIllustration type={service.visual} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-medium text-[#5B6E70]">
                    {service.category} · {service.durationLabel}
                  </p>
                  <h2 className="mt-0.5 text-base font-bold text-[#102325] leading-snug">
                    {service.title}
                  </h2>
                  <p className="mt-1 text-xs text-[#556E71] leading-relaxed">
                    {service.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-[#EFF5F4]">
                <div className="tabular-nums">
                  <span className="text-lg font-bold text-[#102325]">
                    {formatTurkishCurrency(service.price)}
                  </span>{' '}
                  <span className="text-xs text-[#5B6E70]">{service.priceUnit}</span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectServiceToBook(service)}
                  aria-label={`${service.title} için nöbet veya keşif planla`}
                  className="w-11 h-11 rounded-full bg-[#149B9B] hover:bg-[#0F8282] text-white flex items-center justify-center shadow-sm transition-colors cursor-pointer shrink-0"
                >
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
