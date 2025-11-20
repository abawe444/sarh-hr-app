import React, { useState } from 'react';
import { Search, X, Filter } from 'lucide-react';
import { Input } from './input';
import { Button } from './button';
import { Badge } from './badge';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from './popover';

/**
 * مكون بحث متقدم مع فلاتر
 */
export const AdvancedSearch = ({
  onSearch,
  filters = [],
  placeholder = 'ابحث...',
  className = '',
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilters, setActiveFilters] = useState({});
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const handleSearch = (term) => {
    setSearchTerm(term);
    onSearch({ searchTerm: term, filters: activeFilters });
  };

  const handleFilterChange = (filterKey, value) => {
    const newFilters = { ...activeFilters };
    if (value === null || value === '' || value === undefined) {
      delete newFilters[filterKey];
    } else {
      newFilters[filterKey] = value;
    }
    setActiveFilters(newFilters);
    onSearch({ searchTerm, filters: newFilters });
  };

  const clearSearch = () => {
    setSearchTerm('');
    setActiveFilters({});
    onSearch({ searchTerm: '', filters: {} });
  };

  const activeFilterCount = Object.keys(activeFilters).length;

  return (
    <div className={`space-y-3 ${className}`} dir="rtl">
      {/* شريط البحث */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            type="text"
            placeholder={placeholder}
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            className="pr-10 pl-10"
          />
          {searchTerm && (
            <button
              onClick={clearSearch}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* زر الفلاتر */}
        {filters.length > 0 && (
          <Popover open={isFilterOpen} onOpenChange={setIsFilterOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="relative">
                <Filter className="h-4 w-4 ml-2" />
                فلاتر
                {activeFilterCount > 0 && (
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-2 -left-2 h-5 w-5 p-0 flex items-center justify-center rounded-full text-xs"
                  >
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" dir="rtl">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold">الفلاتر</h3>
                  {activeFilterCount > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setActiveFilters({});
                        onSearch({ searchTerm, filters: {} });
                      }}
                    >
                      مسح الكل
                    </Button>
                  )}
                </div>

                {filters.map((filter) => (
                  <div key={filter.key} className="space-y-2">
                    <label className="text-sm font-medium">{filter.label}</label>
                    {filter.type === 'select' ? (
                      <select
                        value={activeFilters[filter.key] || ''}
                        onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500"
                      >
                        <option value="">الكل</option>
                        {filter.options.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    ) : filter.type === 'date' ? (
                      <Input
                        type="date"
                        value={activeFilters[filter.key] || ''}
                        onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                      />
                    ) : (
                      <Input
                        type="text"
                        value={activeFilters[filter.key] || ''}
                        onChange={(e) => handleFilterChange(filter.key, e.target.value)}
                        placeholder={filter.placeholder}
                      />
                    )}
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>
        )}
      </div>

      {/* الفلاتر النشطة */}
      {activeFilterCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {Object.entries(activeFilters).map(([key, value]) => {
            const filter = filters.find((f) => f.key === key);
            if (!filter) return null;

            let displayValue = value;
            if (filter.type === 'select') {
              const option = filter.options.find((o) => o.value === value);
              displayValue = option?.label || value;
            }

            return (
              <Badge
                key={key}
                variant="secondary"
                className="gap-1 pr-3 pl-1"
              >
                <span className="text-xs">
                  {filter.label}: {displayValue}
                </span>
                <button
                  onClick={() => handleFilterChange(key, null)}
                  className="hover:bg-gray-300 rounded-full p-0.5"
                >
                  <X className="h-3 w-3" />
                </button>
              </Badge>
            );
          })}
        </div>
      )}
    </div>
  );
};

/**
 * Hook للتعامل مع البحث والفلترة
 */
export const useAdvancedSearch = (items, searchFields = []) => {
  const [searchParams, setSearchParams] = useState({
    searchTerm: '',
    filters: {},
  });

  const filteredItems = items.filter((item) => {
    // فلترة بالبحث النصي
    if (searchParams.searchTerm) {
      const term = searchParams.searchTerm.toLowerCase();
      const matchesSearch = searchFields.some((field) => {
        const value = String(item[field] || '').toLowerCase();
        return value.includes(term);
      });
      if (!matchesSearch) return false;
    }

    // فلترة بالفلاتر الإضافية
    for (const [key, value] of Object.entries(searchParams.filters)) {
      if (value && item[key] !== value) {
        return false;
      }
    }

    return true;
  });

  return {
    filteredItems,
    searchParams,
    setSearchParams,
  };
};

export default AdvancedSearch;
