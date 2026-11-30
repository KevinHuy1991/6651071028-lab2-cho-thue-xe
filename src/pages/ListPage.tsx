import { useState, useMemo } from 'react';
import carsData from '../data/data.json';
import type { Car } from '../types';
import CarCard from '../components/CarCard';
import Pagination from '../components/Pagination';

const ITEMS_PER_PAGE = 6;

export default function ListPage() {
  const cars = carsData as Car[];
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterLocation, setFilterLocation] = useState('');
  const [filterAvailable, setFilterAvailable] = useState('');
  const [sortBy, setSortBy] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const types = useMemo(() => [...new Set(cars.map((c) => c.type))], [cars]);
  const locations = useMemo(() => [...new Set(cars.map((c) => c.location))], [cars]);

  const filtered = useMemo(() => {
    let result = cars;

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.brand.toLowerCase().includes(q) ||
          c.description.toLowerCase().includes(q)
      );
    }

    if (filterType) {
      result = result.filter((c) => c.type === filterType);
    }

    if (filterLocation) {
      result = result.filter((c) => c.location === filterLocation);
    }

    if (filterAvailable === 'available') {
      result = result.filter((c) => c.available);
    } else if (filterAvailable === 'rented') {
      result = result.filter((c) => !c.available);
    }

    if (sortBy === 'price-asc') {
      result = [...result].sort((a, b) => a.pricePerDay - b.pricePerDay);
    } else if (sortBy === 'price-desc') {
      result = [...result].sort((a, b) => b.pricePerDay - a.pricePerDay);
    } else if (sortBy === 'rating') {
      result = [...result].sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'name') {
      result = [...result].sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [cars, search, filterType, filterLocation, filterAvailable, sortBy]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, currentPage]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
          Tìm xe thuê <span className="text-emerald-700">hoàn hảo</span>
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Lựa chọn đa dạng từ sedan, SUV, MPV đến bán tải. Giá tốt nhất, xe mới, dịch vụ uy tín.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 sm:p-6 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="lg:col-span-2">
            <label htmlFor="search" className="block text-xs font-medium text-gray-700 mb-1">Tìm kiếm</label>
            <input
              id="search"
              type="text"
              placeholder="Tên xe, hãng xe..."
              value={search}
              onChange={(e) => handleSearch(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm text-gray-900 transition-colors"
            />
          </div>
          <div>
            <label htmlFor="filterType" className="block text-xs font-medium text-gray-700 mb-1">Loại xe</label>
            <select
              id="filterType"
              value={filterType}
              onChange={(e) => { setFilterType(e.target.value); setCurrentPage(1); }}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm text-gray-900 transition-colors"
            >
              <option value="">Tất cả</option>
              {types.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filterLocation" className="block text-xs font-medium text-gray-700 mb-1">Khu vực</label>
            <select
              id="filterLocation"
              value={filterLocation}
              onChange={(e) => { setFilterLocation(e.target.value); setCurrentPage(1); }}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm text-gray-900 transition-colors"
            >
              <option value="">Tất cả</option>
              {locations.map((l) => (
                <option key={l} value={l}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sortBy" className="block text-xs font-medium text-gray-700 mb-1">Sắp xếp</label>
            <select
              id="sortBy"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 text-sm text-gray-900 transition-colors"
            >
              <option value="">Mặc định</option>
              <option value="price-asc">Giá tăng dần</option>
              <option value="price-desc">Giá giảm dần</option>
              <option value="rating">Đánh giá cao</option>
              <option value="name">Tên A-Z</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="text-xs font-medium text-gray-600">Trạng thái:</span>
          {['', 'available', 'rented'].map((val) => (
            <button
              key={val}
              onClick={() => { setFilterAvailable(val); setCurrentPage(1); }}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                filterAvailable === val
                  ? 'bg-emerald-700 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {val === '' ? 'Tất cả' : val === 'available' ? 'Còn trống' : 'Đã thuê'}
            </button>
          ))}
          <span className="ml-auto text-sm text-gray-600">
            {filtered.length} xe được tìm thấy
          </span>
        </div>
      </div>

      {/* Grid */}
      {paginated.length === 0 ? (
        <div className="text-center py-16">
          <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <p className="text-gray-700 text-lg font-medium">Không tìm thấy xe phù hợp</p>
          <p className="text-gray-600 text-sm mt-1">Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {paginated.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
}
