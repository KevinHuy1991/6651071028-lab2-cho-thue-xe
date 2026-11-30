import { useState, useCallback, useRef, useEffect } from 'react';
import type { Car, RentalFormData } from '../types';
import { validateEmail, formatCurrency } from '../utils';
import { useToast } from '../hooks/useToast';

interface RentalFormProps {
  car: Car;
  onClose: () => void;
}

const STEPS = ['Thông tin cá nhân', 'Thời gian thuê', 'Xác nhận'];

export default function RentalForm({ car, onClose }: RentalFormProps) {
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<keyof RentalFormData, string>>>({});
  const { showToast } = useToast();
  const modalRef = useRef<HTMLDivElement>(null);

  const [formData, setFormData] = useState<RentalFormData>({
    fullName: '',
    email: '',
    phone: '',
    pickupDate: '',
    returnDate: '',
    pickupLocation: car.location,
    notes: '',
  });

  const handleChange = useCallback((field: keyof RentalFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }, []);

  const validateStep1 = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof RentalFormData, string>> = {};
    if (!formData.fullName.trim()) newErrors.fullName = 'Vui lòng nhập họ tên';
    if (!formData.email.trim()) {
      newErrors.email = 'Vui lòng nhập email';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Email không hợp lệ';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Vui lòng nhập số điện thoại';
    } else if (!/^0\d{9}$/.test(formData.phone)) {
      newErrors.phone = 'Số điện thoại không hợp lệ (10 chữ số, bắt đầu bằng 0)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const validateStep2 = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof RentalFormData, string>> = {};
    if (!formData.pickupDate) newErrors.pickupDate = 'Vui lòng chọn ngày nhận xe';
    if (!formData.returnDate) newErrors.returnDate = 'Vui lòng chọn ngày trả xe';
    if (formData.pickupDate && formData.returnDate && formData.returnDate <= formData.pickupDate) {
      newErrors.returnDate = 'Ngày trả xe phải sau ngày nhận xe';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData]);

  const handleNext = useCallback(() => {
    if (step === 0 && !validateStep1()) return;
    if (step === 1 && !validateStep2()) return;
    setStep((s) => s + 1);
  }, [step, validateStep1, validateStep2]);

  const handleBack = useCallback(() => {
    setStep((s) => Math.max(0, s - 1));
  }, []);

  const handleSubmit = useCallback(() => {
    showToast(`Đặt thuê xe ${car.name} thành công! Chúng tôi sẽ liên hệ sớm.`, 'success');
    onClose();
  }, [car.name, showToast, onClose]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    const modal = modalRef.current;
    if (!modal) return;
    const focusable = modal.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length > 0) focusable[0].focus();

    const handleTab = (e: KeyboardEvent) => {
      if (e.key !== 'Tab' || focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleTab);
    return () => document.removeEventListener('keydown', handleTab);
  }, [step]);

  const days =
    formData.pickupDate && formData.returnDate
      ? Math.max(1, Math.ceil((new Date(formData.returnDate).getTime() - new Date(formData.pickupDate).getTime()) / 86400000))
      : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Form đặt thuê xe">
      <div ref={modalRef} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-900">Đặt thuê xe</h2>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 transition-colors" aria-label="Đóng form đặt thuê xe">
            <svg className="w-5 h-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Steps indicator */}
        <div className="px-6 pt-4">
          <div className="flex items-center justify-between mb-6">
            {STEPS.map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                  i <= step ? 'bg-emerald-700 text-white' : 'bg-gray-200 text-gray-700'
                }`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className={`text-sm hidden sm:block ${i <= step ? 'text-emerald-700 font-medium' : 'text-gray-600'}`}>
                  {label}
                </span>
                {i < STEPS.length - 1 && (
                  <div className={`w-8 sm:w-12 h-0.5 ${i < step ? 'bg-emerald-700' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Step content */}
        <div className="px-6 pb-6">
          {step === 0 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-gray-800 mb-1">Họ và tên *</label>
                <input
                  id="fullName"
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => handleChange('fullName', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border ${errors.fullName ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-colors`}
                  placeholder="Nguyễn Văn A"
                />
                {errors.fullName && <p className="text-red-600 text-xs mt-1">{errors.fullName}</p>}
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-800 mb-1">Email *</label>
                <input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border ${errors.email ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-colors`}
                  placeholder="email@example.com"
                />
                {errors.email && <p className="text-red-600 text-xs mt-1">{errors.email}</p>}
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-800 mb-1">Số điện thoại *</label>
                <input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleChange('phone', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border ${errors.phone ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-colors`}
                  placeholder="0901234567"
                />
                {errors.phone && <p className="text-red-600 text-xs mt-1">{errors.phone}</p>}
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label htmlFor="pickupDate" className="block text-sm font-medium text-gray-800 mb-1">Ngày nhận xe *</label>
                <input
                  id="pickupDate"
                  type="date"
                  value={formData.pickupDate}
                  onChange={(e) => handleChange('pickupDate', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border ${errors.pickupDate ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-colors`}
                />
                {errors.pickupDate && <p className="text-red-600 text-xs mt-1">{errors.pickupDate}</p>}
              </div>
              <div>
                <label htmlFor="returnDate" className="block text-sm font-medium text-gray-800 mb-1">Ngày trả xe *</label>
                <input
                  id="returnDate"
                  type="date"
                  value={formData.returnDate}
                  onChange={(e) => handleChange('returnDate', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border ${errors.returnDate ? 'border-red-500' : 'border-gray-200'} focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-colors`}
                />
                {errors.returnDate && <p className="text-red-600 text-xs mt-1">{errors.returnDate}</p>}
              </div>
              <div>
                <label htmlFor="pickupLocation" className="block text-sm font-medium text-gray-800 mb-1">Địa điểm nhận xe</label>
                <select
                  id="pickupLocation"
                  value={formData.pickupLocation}
                  onChange={(e) => handleChange('pickupLocation', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-colors"
                >
                  <option value="TP. Hồ Chí Minh">TP. Hồ Chí Minh</option>
                  <option value="Hà Nội">Hà Nội</option>
                  <option value="Đà Nẵng">Đà Nẵng</option>
                </select>
              </div>
              <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-800 mb-1">Ghi chú</label>
                <textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleChange('notes', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 transition-colors resize-none"
                  rows={3}
                  placeholder="Yêu cầu đặc biệt..."
                />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="bg-emerald-50 rounded-xl p-4">
                <h3 className="font-bold text-emerald-900 mb-3">Thông tin đặt xe</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-gray-700">Xe:</span><span className="font-medium text-gray-900">{car.name}</span></div>
                  <div className="flex justify-between"><span className="text-gray-700">Họ tên:</span><span className="font-medium text-gray-900">{formData.fullName}</span></div>
                  <div className="flex justify-between"><span className="text-gray-700">Email:</span><span className="font-medium text-gray-900">{formData.email}</span></div>
                  <div className="flex justify-between"><span className="text-gray-700">SĐT:</span><span className="font-medium text-gray-900">{formData.phone}</span></div>
                  <div className="flex justify-between"><span className="text-gray-700">Nhận xe:</span><span className="font-medium text-gray-900">{formData.pickupDate}</span></div>
                  <div className="flex justify-between"><span className="text-gray-700">Trả xe:</span><span className="font-medium text-gray-900">{formData.returnDate}</span></div>
                  <div className="flex justify-between"><span className="text-gray-700">Địa điểm:</span><span className="font-medium text-gray-900">{formData.pickupLocation}</span></div>
                  <div className="flex justify-between"><span className="text-gray-700">Số ngày:</span><span className="font-medium text-gray-900">{days} ngày</span></div>
                  <hr className="border-emerald-200" />
                  <div className="flex justify-between text-base">
                    <span className="font-bold text-emerald-900">Tổng tiền:</span>
                    <span className="font-bold text-emerald-700">{formatCurrency(car.pricePerDay * days)}</span>
                  </div>
                </div>
              </div>
              {formData.notes && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <span className="text-sm text-gray-700">Ghi chú: </span>
                  <span className="text-sm text-gray-900">{formData.notes}</span>
                </div>
              )}
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex justify-between mt-6 pt-4 border-t border-gray-100">
            {step > 0 ? (
              <button
                onClick={handleBack}
                className="px-5 py-2.5 rounded-xl text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                Quay lại
              </button>
            ) : (
              <div />
            )}
            {step < STEPS.length - 1 ? (
              <button
                onClick={handleNext}
                className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 transition-colors"
              >
                Tiếp theo
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                className="px-5 py-2.5 rounded-xl text-sm font-medium text-white bg-emerald-700 hover:bg-emerald-800 transition-colors"
              >
                Xác nhận đặt xe
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
