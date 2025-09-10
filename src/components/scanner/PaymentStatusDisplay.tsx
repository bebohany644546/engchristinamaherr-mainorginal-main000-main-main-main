
import React from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

interface PaymentStatusDisplayProps {
  paymentStatus: {
    paid: boolean;
    studentName?: string;
  } | null;
  previousLessonAbsent: boolean; // New prop for previous absence status
}

export function PaymentStatusDisplay({ paymentStatus, previousLessonAbsent }: PaymentStatusDisplayProps) {
  if (!paymentStatus) return null;
  
  return (
    <div className="mt-4">
      <div className={`p-3 rounded-lg text-center ${paymentStatus.paid ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
        <div className="flex items-center justify-center gap-2">
          {paymentStatus.paid ? (
            <CheckCircle2 className="text-green-400" size={20} />
          ) : (
            <AlertCircle className="text-red-400" size={20} />
          )}
          <p className="text-white font-bold">
            {paymentStatus.studentName}
          </p>
        </div>
        <p className="text-sm text-white mt-1">
          {paymentStatus.paid 
            ? 'الطالب مدفوع الاشتراك للدرس الحالي' 
            : 'الطالب غير مدفوع الاشتراك للدرس الحالي - يرجى التنبيه'}
        </p>
      </div>

      {previousLessonAbsent && (
        <div className="mt-3 p-4 rounded-lg text-center bg-yellow-600/30 border-2 border-yellow-400 animate-pulse shadow-lg">
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-2xl animate-bounce">⚠️</span>
            <span className="text-2xl animate-bounce" style={{animationDelay: '0.1s'}}>⚠️</span>
            <span className="text-2xl animate-bounce" style={{animationDelay: '0.2s'}}>⚠️</span>
          </div>
          <p className="text-yellow-200 font-bold text-xl mb-1">
            🚨 تحذير هام 🚨
          </p>
          <p className="text-yellow-100 font-bold text-lg">
            الطالب كان غائب الحصة السابقة!
          </p>
          <p className="text-yellow-200 text-sm mt-1">
            يرجى التنبيه والمتابعة مع الطالب
          </p>
        </div>
      )}
    </div>
  );
}
