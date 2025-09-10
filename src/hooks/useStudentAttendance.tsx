
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { usePayments } from "@/hooks/use-payments";
import { toast } from "@/hooks/use-toast";
import { Attendance } from "@/types"; // Import Attendance type

export function useStudentAttendance() {
  const [scannedCode, setScannedCode] = useState<string>("");
  const [paymentStatus, setPaymentStatus] = useState<{paid: boolean, studentName?: string} | null>(null);
  const [previousLessonAbsent, setPreviousLessonAbsent] = useState<boolean>(false); // New state for previous absence
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  
  const { getStudentByCode } = useAuth();
  const { addAttendance, getNextLessonNumber, getDisplayLessonNumber, getStudentAttendance } = useData(); // Added getStudentAttendance
  const { hasStudentPaidForCurrentLesson, refreshPayments } = usePayments();

  const processScannedCode = async (code: string) => {
    setIsProcessing(true);
    
    // إعادة تعيين الحالات السابقة
    setPreviousLessonAbsent(false);
    setPaymentStatus(null);
    
    try {
      const student = await getStudentByCode(code);
      if (student) {
        // الحصول على رقم الحصة التالية باستخدام الدالة الموحدة
        const rawLessonCount = getNextLessonNumber(student.id);

        // حساب رقم الحصة للعرض (دائري من 1 إلى 8)
        const displayLessonCount = getDisplayLessonNumber(rawLessonCount);
        
        // تحديث بيانات المدفوعات قبل فحص حالة الدفع لضمان الحصول على أحدث البيانات
        await refreshPayments();
        
        // Check if student has paid for this lesson
        const hasPaid = hasStudentPaidForCurrentLesson(student.id, rawLessonCount);
        
        // Determine previous lesson number
        const previousLessonNumber = rawLessonCount > 1 ? rawLessonCount - 1 : 0; // If rawLessonCount is 1, there's no previous lesson
        
        // Check if student was absent in the previous lesson (only if there is a previous lesson)
        let wasAbsentPreviousLesson = false;
        if (previousLessonNumber > 0) {
          try {
            const studentAllAttendance: Attendance[] = await getStudentAttendance(student.id);
            
            // التحقق من وجود سجل غياب للحصة السابقة
            wasAbsentPreviousLesson = studentAllAttendance.some(
              (record) => record.lessonNumber === previousLessonNumber && record.status === "absent"
            );
            
            console.log(`Previous lesson check for student ${student.id}:`, {
              previousLessonNumber,
              attendanceRecords: studentAllAttendance.filter(r => r.lessonNumber === previousLessonNumber),
              wasAbsent: wasAbsentPreviousLesson
            });
          } catch (error) {
            console.error("Error checking previous lesson attendance:", error);
            // في حالة الخطأ، لا نعرض التحذير
            wasAbsentPreviousLesson = false;
          }
        }
        setPreviousLessonAbsent(wasAbsentPreviousLesson); // Update new state
        
        // Update payment status state
        setPaymentStatus({
          paid: hasPaid,
          studentName: student.name
        });
        
        // Record attendance regardless of payment status
        await addAttendance(student.id, student.name, "present", rawLessonCount);
        
        // Play sound effect
        const audio = new Audio("/attendance-present.mp3");
        audio.play().catch(e => console.error("Sound play failed:", e));
        
        toast({
          title: "✅ تم تسجيل الحضور",
          description: `تم تسجيل حضور الطالب ${student.name} (الحصة ${displayLessonCount})${!hasPaid ? ' (غير مدفوع)' : ''}`
        });
        
        // Clear code field after successful processing
        setScannedCode("");
        return true;
      } else {
        toast({
          variant: "destructive",
          title: "❌ كود غير صالح",
          description: "لم يتم العثور على طالب بهذا الكود"
        });
        return false;
      }
    } catch (error) {
      console.error("Error processing scanned code:", error);
      toast({
        variant: "destructive",
        title: "❌ خطأ",
        description: "حدث خطأ أثناء معالجة الكود"
      });
      return false;
    } finally {
      setIsProcessing(false);
    }
  };

  const handleManualEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scannedCode || isProcessing) return;
    
    await processScannedCode(scannedCode);
  };

  return {
    scannedCode,
    setScannedCode,
    paymentStatus,
    isProcessing,
    setIsProcessing,
    processScannedCode,
    handleManualEntry,
    previousLessonAbsent // Return new state
  };
}
