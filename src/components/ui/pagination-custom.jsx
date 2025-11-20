import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from './button';

/**
 * مكون Pagination قابل لإعادة الاستخدام
 */
export const Pagination = ({
  currentPage,
  totalPages,
  onPageChange,
  pageSize = 10,
  totalItems = 0,
  showInfo = true,
}) => {
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
  };

  const renderPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    if (endPage - startPage < maxVisible - 1) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }

    // زر الصفحة الأولى
    if (startPage > 1) {
      pages.push(
        <Button
          key={1}
          variant="outline"
          size="sm"
          onClick={() => goToPage(1)}
          className="w-10"
        >
          1
        </Button>
      );
      if (startPage > 2) {
        pages.push(
          <span key="dots1" className="px-2">
            ...
          </span>
        );
      }
    }

    // أرقام الصفحات
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <Button
          key={i}
          variant={i === currentPage ? 'default' : 'outline'}
          size="sm"
          onClick={() => goToPage(i)}
          className={`w-10 ${
            i === currentPage
              ? 'bg-orange-600 hover:bg-orange-700 text-white'
              : ''
          }`}
        >
          {i}
        </Button>
      );
    }

    // زر الصفحة الأخيرة
    if (endPage < totalPages) {
      if (endPage < totalPages - 1) {
        pages.push(
          <span key="dots2" className="px-2">
            ...
          </span>
        );
      }
      pages.push(
        <Button
          key={totalPages}
          variant="outline"
          size="sm"
          onClick={() => goToPage(totalPages)}
          className="w-10"
        >
          {totalPages}
        </Button>
      );
    }

    return pages;
  };

  if (totalPages <= 1) return null;

  return (
    <div className="flex items-center justify-between px-2 py-4" dir="rtl">
      {/* معلومات العرض */}
      {showInfo && (
        <div className="text-sm text-gray-600">
          عرض {startItem} - {endItem} من {totalItems}
        </div>
      )}

      {/* أزرار التنقل */}
      <div className="flex items-center gap-2">
        {/* الذهاب للبداية */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => goToPage(1)}
          disabled={currentPage === 1}
          title="الصفحة الأولى"
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>

        {/* السابق */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => goToPage(currentPage - 1)}
          disabled={currentPage === 1}
          title="السابق"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>

        {/* أرقام الصفحات */}
        <div className="hidden sm:flex items-center gap-1">
          {renderPageNumbers()}
        </div>

        {/* التالي */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => goToPage(currentPage + 1)}
          disabled={currentPage === totalPages}
          title="التالي"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        {/* الذهاب للنهاية */}
        <Button
          variant="outline"
          size="sm"
          onClick={() => goToPage(totalPages)}
          disabled={currentPage === totalPages}
          title="الصفحة الأخيرة"
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
      </div>

      {/* عرض رقم الصفحة للشاشات الصغيرة */}
      <div className="sm:hidden text-sm text-gray-600">
        صفحة {currentPage} من {totalPages}
      </div>
    </div>
  );
};

/**
 * Hook للتعامل مع Pagination
 */
export const usePagination = (items, itemsPerPage = 10) => {
  const [currentPage, setCurrentPage] = React.useState(1);
  
  const totalPages = Math.ceil(items.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = items.slice(startIndex, endIndex);

  const goToPage = (page) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  React.useEffect(() => {
    // إعادة تعيين الصفحة عند تغيير العناصر
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [items.length, totalPages, currentPage]);

  return {
    currentPage,
    totalPages,
    currentItems,
    goToPage,
    hasNext: currentPage < totalPages,
    hasPrevious: currentPage > 1,
  };
};

export default Pagination;
