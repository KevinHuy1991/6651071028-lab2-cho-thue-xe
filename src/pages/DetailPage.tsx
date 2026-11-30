import { useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import carsData from '../data/data.json';
import type { Car } from '../types';
import { formatCurrency } from '../utils';
import RentalForm from '../components/RentalForm';

export default function DetailPage() {
  const { id } = useParams<{ id: string }>();
  const cars = carsData as Car[];
  const car = cars.find((c) => c.id === Number(id));
  const [showForm, setShowForm] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleImgError = useCallback(() => {
    setImgError(true);
  }, []);

  if (!car) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <svg className="w-20 h-20 text-gray-400 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Không tìm thấy xe</h1>
        <p className="text-gray-600 mb-6">Xe bạn đang tìm không tồn tại hoặc đã bị xóa.</p>
        <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-700 text-white rounded-xl font-medium hover:bg-emerald-800 transition-colors">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Về trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-600 mb-6" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-emerald-700 transition-colors">Trang chủ</Link>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        <span className="text-gray-900 font-medium">{car.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image */}
        <div className="rounded-2xl overflow-hidden shadow-md">
          {imgError ? (
            <div className="w-full h-64 sm:h-96 bg-gradient-to-br from-emerald-100 to-emerald-200 flex items-center justify-center">
              <svg className="w-24 h-24 text-emerald-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
              </svg>
            </div>
          ) : (
            <img
              src={car.image}
              alt={`Hình ảnh xe ${car.name} - ${car.type} ${car.seats} chỗ cho thuê`}
              width={400}
              height={300}
              className="w-full h-64 sm:h-96 object-cover"
              onError={handleImgError}
            />
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-semibold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
              {car.type}
            </span>
            <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
              car.available ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'
            }`}>
              {car.available ? 'Còn trống' : 'Đã cho thuê'}
            </span>
          </div>

          <h1 className="text-3xl font-bold text-gray-900 mb-2">{car.name}</h1>

          <div className="flex items-center gap-2 mb-4">
            <div className="flex items-center gap-1">
              <svg className="w-5 h-5 text-amber-500 fill-current" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span className="font-bold text-gray-800">{car.rating}</span>
            </div>
            <span className="text-gray-500" aria-hidden="true">•</span>
            <span className="text-gray-600">{car.location}</span>
            <span className="text-gray-500" aria-hidden="true">•</span>
            <span className="text-gray-600">{car.year}</span>
          </div>

          <p className="text-gray-700 leading-relaxed mb-6">{car.description}</p>

          {/* Specs */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-xs text-gray-600 mb-1">Số chỗ</p>
              <p className="text-lg font-bold text-gray-800">{car.seats}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-xs text-gray-600 mb-1">Hộp số</p>
              <p className="text-lg font-bold text-gray-800">{car.transmission}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-xs text-gray-600 mb-1">Nhiên liệu</p>
              <p className="text-lg font-bold text-gray-800">{car.fuel}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-4 text-center">
              <p className="text-xs text-gray-600 mb-1">Hãng xe</p>
              <p className="text-lg font-bold text-gray-800">{car.brand}</p>
            </div>
          </div>

          {/* Features */}
          <div className="mb-6">
            <h2 className="text-sm font-semibold text-gray-800 mb-3">Tính năng nổi bật</h2>
            <div className="flex flex-wrap gap-2">
              {car.features.map((f) => (
                <span key={f} className="px-3 py-1.5 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-medium">
                  {f}
                </span>
              ))}
            </div>
          </div>

          {/* Price & CTA */}
          <div className="bg-gradient-to-r from-emerald-50 to-green-50 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <p className="text-sm text-gray-600">Giá thuê</p>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-emerald-700">{formatCurrency(car.pricePerDay)}</span>
                <span className="text-gray-600">/ngày</span>
              </div>
            </div>
            <button
              onClick={() => setShowForm(true)}
              disabled={!car.available}
              className="w-full sm:w-auto px-8 py-3 bg-emerald-700 text-white rounded-xl font-semibold hover:bg-emerald-800 disabled:bg-gray-300 disabled:text-gray-700 disabled:cursor-not-allowed transition-colors shadow-md"
            >
              {car.available ? 'Đặt thuê ngay' : 'Xe đã được thuê'}
            </button>
          </div>
        </div>
      </div>

      {/* Rental Form Modal */}
      {showForm && <RentalForm car={car} onClose={() => setShowForm(false)} />}
    </div>
  );
}
