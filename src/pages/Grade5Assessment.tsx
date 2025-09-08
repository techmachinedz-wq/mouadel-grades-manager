import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Download, FileText, Plus, RotateCcw, Save, Trash2, User, GraduationCap, MapPin, School, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';
import mouadelLogo from "@/assets/mouadel-logo.png";

// Types for Grade 5 Assessment
interface Grade5Student {
  id: string;
  name: string;
  // Criteria 1: ملاءمة وضعيات الجسم مع مختلف المواقف
  c1_indicator1: number; // يتوازن ويتنقل بوزن جسمه
  c1_indicator2: number; // ينسّق بين الحركة والأعضاء
  c1_indicator3: number; // يتواصل إيجابياً مع زملائه
  c1_grade: string; // أ/ب/ج/د
  
  // Criteria 2: التقيد بالتعليمات الملازمة للوضعية والموقف
  c2_indicator1: number; // يجري، يقفز، يرمي
  c2_indicator2: number; // يبدع، يغيّر، يبدّل
  c2_indicator3: number; // يراعي التوجيهات والضوابط
  c2_grade: string;
  
  // Criteria 3: توظيف المفاهيم الأساسية للألعاب ومبادئها الأولية
  c3_indicator1: number; // يدافع ويهاجم
  c3_indicator2: number; // يوزع جهده
  c3_indicator3: number; // يحترم قواعد اللعب
  c3_grade: string;
  
  // Criteria 4: استخدام مختلف الوسائل بالكيفية المناسبة
  c4_indicator1: number; // يتحكم في الأداة
  c4_indicator2: number; // يدفع، يمرر، يراوغ
  c4_indicator3: number; // ينقل، يقذف
  c4_grade: string;
  
  // Criteria 5: الالتزام بأخلاقيات الممارسة
  c5_indicator1: number; // يحترم الغير
  c5_indicator2: number; // يتسامح ويتضامن
  c5_indicator3: number; // يتحمل المسؤولية
  c5_grade: string;
  
  finalCompetence: string; // الكفاءة الشاملة النهائية
}

interface TeacherInfo {
  name: string;
  state: string;
  school: string;
  academicYear: string;
  date: string;
}

interface Grade5ClassData {
  students: Grade5Student[];
  teacherInfo: TeacherInfo;
}

// Default classes
const DEFAULT_CLASSES = [
  'سنة خامسة أ', 'سنة خامسة ب', 'سنة خامسة ج'
];

// Grade calculation for criteria (based on sum of 3 indicators)
const calculateCriteriaGrade = (indicator1: number, indicator2: number, indicator3: number): string => {
  const sum = indicator1 + indicator2 + indicator3;
  if (sum === 3) return 'أ';
  if (sum === 2) return 'ب';
  if (sum === 1) return 'ج';
  return 'د';
};

// Calculate final competence based on all criteria grades
const calculateFinalCompetence = (c1: string, c2: string, c3: string, c4: string, c5: string): string => {
  const grades = [c1, c2, c3, c4, c5];
  const aCount = grades.filter(g => g === 'أ').length;
  const bCount = grades.filter(g => g === 'ب').length;
  
  if (aCount >= 4) return 'أ';
  if (aCount >= 3 || (aCount >= 2 && bCount >= 2)) return 'ب';
  if (aCount >= 1 || bCount >= 3) return 'ج';
  return 'د';
};

// Grade colors
const getGradeColor = (grade: string): string => {
  switch (grade) {
    case 'أ': return 'bg-green-100 text-green-800 border-green-200';
    case 'ب': return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'ج': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    case 'د': return 'bg-red-100 text-red-800 border-red-200';
    default: return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const Grade5Assessment: React.FC = () => {
  const [currentClass, setCurrentClass] = useState<string>('سنة خامسة أ');
  const [students, setStudents] = useState<Grade5Student[]>([]);
  const [teacherInfo, setTeacherInfo] = useState<TeacherInfo>({
    name: '',
    state: '',
    school: '',
    academicYear: '2024/2025',
    date: new Date().toISOString().split('T')[0]
  });
  const [newStudentName, setNewStudentName] = useState<string>('');
  const { toast } = useToast();

  // Create new student with default values
  const createNewStudent = (name: string): Grade5Student => ({
    id: Date.now().toString(),
    name,
    c1_indicator1: 0,
    c1_indicator2: 0,
    c1_indicator3: 0,
    c1_grade: 'د',
    c2_indicator1: 0,
    c2_indicator2: 0,
    c2_indicator3: 0,
    c2_grade: 'د',
    c3_indicator1: 0,
    c3_indicator2: 0,
    c3_indicator3: 0,
    c3_grade: 'د',
    c4_indicator1: 0,
    c4_indicator2: 0,
    c4_indicator3: 0,
    c4_grade: 'د',
    c5_indicator1: 0,
    c5_indicator2: 0,
    c5_indicator3: 0,
    c5_grade: 'د',
    finalCompetence: 'د'
  });

  // Load data from localStorage
  const loadData = useCallback(() => {
    const savedData = localStorage.getItem(`grade5_assessment_${currentClass}`);
    if (savedData) {
      const data: Grade5ClassData = JSON.parse(savedData);
      setStudents(data.students || []);
      setTeacherInfo(data.teacherInfo || teacherInfo);
    } else {
      setStudents([]);
    }
  }, [currentClass]);

  // Save data to localStorage
  const saveData = useCallback(() => {
    const data: Grade5ClassData = {
      students,
      teacherInfo
    };
    localStorage.setItem(`grade5_assessment_${currentClass}`, JSON.stringify(data));
    toast({
      title: "تم حفظ البيانات",
      description: `تم حفظ بيانات ${currentClass} بنجاح`,
    });
  }, [students, teacherInfo, currentClass, toast]);

  // Update student indicators and recalculate grades
  const updateStudent = (studentId: string, field: keyof Grade5Student, value: number | string) => {
    setStudents(prevStudents => 
      prevStudents.map(student => {
        if (student.id !== studentId) return student;
        
        const updatedStudent = { ...student, [field]: value };
        
        // Recalculate criteria grades when indicators change
        updatedStudent.c1_grade = calculateCriteriaGrade(
          updatedStudent.c1_indicator1, 
          updatedStudent.c1_indicator2, 
          updatedStudent.c1_indicator3
        );
        updatedStudent.c2_grade = calculateCriteriaGrade(
          updatedStudent.c2_indicator1, 
          updatedStudent.c2_indicator2, 
          updatedStudent.c2_indicator3
        );
        updatedStudent.c3_grade = calculateCriteriaGrade(
          updatedStudent.c3_indicator1, 
          updatedStudent.c3_indicator2, 
          updatedStudent.c3_indicator3
        );
        updatedStudent.c4_grade = calculateCriteriaGrade(
          updatedStudent.c4_indicator1, 
          updatedStudent.c4_indicator2, 
          updatedStudent.c4_indicator3
        );
        updatedStudent.c5_grade = calculateCriteriaGrade(
          updatedStudent.c5_indicator1, 
          updatedStudent.c5_indicator2, 
          updatedStudent.c5_indicator3
        );
        
        // Calculate final competence
        updatedStudent.finalCompetence = calculateFinalCompetence(
          updatedStudent.c1_grade,
          updatedStudent.c2_grade,
          updatedStudent.c3_grade,
          updatedStudent.c4_grade,
          updatedStudent.c5_grade
        );
        
        return updatedStudent;
      })
    );
  };

  // Add new student
  const addStudent = () => {
    if (!newStudentName.trim()) {
      toast({
        title: "خطأ",
        description: "يرجى إدخال اسم التلميذ",
        variant: "destructive",
      });
      return;
    }
    
    const newStudent = createNewStudent(newStudentName.trim());
    setStudents(prev => [...prev, newStudent]);
    setNewStudentName('');
    toast({
      title: "تم إضافة التلميذ",
      description: `تم إضافة ${newStudentName} بنجاح`,
    });
  };

  // Delete student
  const deleteStudent = (studentId: string) => {
    setStudents(prev => prev.filter(s => s.id !== studentId));
    toast({
      title: "تم حذف التلميذ",
      description: "تم حذف التلميذ بنجاح",
    });
  };

  // Export to Excel
  const exportToExcel = () => {
    const data = students.map(student => ({
      'الاسم واللقب': student.name,
      'المعيار 1 - المؤشر 1': student.c1_indicator1,
      'المعيار 1 - المؤشر 2': student.c1_indicator2,
      'المعيار 1 - المؤشر 3': student.c1_indicator3,
      'المعيار 1 - التقدير': student.c1_grade,
      'المعيار 2 - المؤشر 1': student.c2_indicator1,
      'المعيار 2 - المؤشر 2': student.c2_indicator2,
      'المعيار 2 - المؤشر 3': student.c2_indicator3,
      'المعيار 2 - التقدير': student.c2_grade,
      'المعيار 3 - المؤشر 1': student.c3_indicator1,
      'المعيار 3 - المؤشر 2': student.c3_indicator2,
      'المعيار 3 - المؤشر 3': student.c3_indicator3,
      'المعيار 3 - التقدير': student.c3_grade,
      'المعيار 4 - المؤشر 1': student.c4_indicator1,
      'المعيار 4 - المؤشر 2': student.c4_indicator2,
      'المعيار 4 - المؤشر 3': student.c4_indicator3,
      'المعيار 4 - التقدير': student.c4_grade,
      'المعيار 5 - المؤشر 1': student.c5_indicator1,
      'المعيار 5 - المؤشر 2': student.c5_indicator2,
      'المعيار 5 - المؤشر 3': student.c5_indicator3,
      'المعيار 5 - التقدير': student.c5_grade,
      'الكفاءة الشاملة': student.finalCompetence
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'تقييم المكتسبات');
    XLSX.writeFile(wb, `تقييم_المكتسبات_${currentClass}_${new Date().toLocaleDateString('ar-DZ')}.xlsx`);
  };

  // Reset all data
  const resetData = () => {
    setStudents([]);
    localStorage.removeItem(`grade5_assessment_${currentClass}`);
    toast({
      title: "تم إعادة تعيين البيانات",
      description: "تم حذف جميع البيانات بنجاح",
    });
  };

  useEffect(() => {
    loadData();
    
    // Force landscape orientation on mobile for Grade 5 Assessment
    try {
      if ('screen' in window && 'orientation' in window.screen) {
        const orientation = window.screen.orientation as any;
        if (orientation && orientation.lock) {
          orientation.lock('landscape').catch(() => {
            // Orientation lock not supported or denied
          });
        }
      }
    } catch (error) {
      // Orientation API not supported
    }
    
    return () => {
      // Unlock orientation when leaving the page
      try {
        if ('screen' in window && 'orientation' in window.screen) {
          const orientation = window.screen.orientation as any;
          if (orientation && orientation.unlock) {
            orientation.unlock();
          }
        }
      } catch (error) {
        // Orientation API not supported
      }
    };
  }, [loadData]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-2 md:p-4" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
        {/* Header */}
        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
          <CardHeader className="text-center bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-t-lg">
            <CardTitle className="text-xl md:text-2xl font-bold flex flex-col md:flex-row items-center justify-center gap-3">
              <img src={mouadelLogo} alt="Mouadel Logo" className="h-12 w-12 md:h-16 md:w-16" />
              <div className="text-center">
                <div>بطاقة تقييم الكفاءة الختامية</div>
                <div className="text-lg text-green-200 mt-1 font-normal">السنة الخامسة ابتدائي</div>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 md:p-6">
            {/* Navigation */}
            <div className="flex justify-between items-center mb-4 md:mb-6">
              <Link to="/" className="text-blue-600 hover:text-blue-800 underline flex items-center gap-2 text-sm md:text-base">
                ← العودة للصفحة الرئيسية
              </Link>
            </div>

            {/* Teacher Info */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4 mb-4 md:mb-6">
              <div>
                <Label htmlFor="teacher-name" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  اسم الأستاذ
                </Label>
                <Input
                  id="teacher-name"
                  value={teacherInfo.name}
                  onChange={(e) => setTeacherInfo(prev => ({...prev, name: e.target.value}))}
                  placeholder="اسم الأستاذ"
                />
              </div>
              
              <div>
                <Label htmlFor="academic-year" className="flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" />
                  السنة الدراسية
                </Label>
                <Input
                  id="academic-year"
                  value={teacherInfo.academicYear}
                  onChange={(e) => setTeacherInfo(prev => ({...prev, academicYear: e.target.value}))}
                  placeholder="2024/2025"
                />
              </div>
              
              <div>
                <Label htmlFor="date" className="flex items-center gap-2">
                  📅 التاريخ
                </Label>
                <Input
                  id="date"
                  type="date"
                  value={teacherInfo.date}
                  onChange={(e) => setTeacherInfo(prev => ({...prev, date: e.target.value}))}
                />
              </div>
              
              <div>
                <Label htmlFor="school" className="flex items-center gap-2">
                  <School className="h-4 w-4" />
                  اسم المؤسسة
                </Label>
                <Input
                  id="school"
                  value={teacherInfo.school}
                  onChange={(e) => setTeacherInfo(prev => ({...prev, school: e.target.value}))}
                  placeholder="اسم المؤسسة"
                />
              </div>
              
              <div>
                <Label htmlFor="state" className="flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  الولاية
                </Label>
                <Input
                  id="state"
                  value={teacherInfo.state}
                  onChange={(e) => setTeacherInfo(prev => ({...prev, state: e.target.value}))}
                  placeholder="الولاية"
                />
              </div>
            </div>

            <Separator className="my-6" />

            {/* Class Selection and Controls */}
            <div className="flex flex-wrap items-center gap-2 md:gap-4 mb-4 md:mb-6">
              <div className="flex items-center gap-2">
                <Label htmlFor="class-select">القسم:</Label>
                <Select value={currentClass} onValueChange={setCurrentClass}>
                  <SelectTrigger className="w-32 md:w-48">
                    <SelectValue placeholder="اختر القسم" />
                  </SelectTrigger>
                  <SelectContent>
                    {DEFAULT_CLASSES.map((className) => (
                      <SelectItem key={className} value={className}>
                        {className}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Input
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="اسم التلميذ الجديد"
                  className="w-32 md:w-48"
                  onKeyPress={(e) => e.key === 'Enter' && addStudent()}
                />
                <Button onClick={addStudent} className="bg-green-600 hover:bg-green-700 text-xs md:text-sm">
                  <Plus className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden md:inline">إضافة</span>
                  <span className="md:hidden">+</span>
                </Button>
              </div>

              <div className="flex gap-1 md:gap-2">
                <Button onClick={saveData} className="bg-blue-600 hover:bg-blue-700 text-xs md:text-sm px-2 md:px-4">
                  <Save className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden md:inline">حفظ</span>
                </Button>
                <Button onClick={exportToExcel} className="bg-emerald-600 hover:bg-emerald-700 text-xs md:text-sm px-2 md:px-4">
                  <Download className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden md:inline">Excel</span>
                </Button>
                <Button onClick={resetData} variant="destructive" className="text-xs md:text-sm px-2 md:px-4">
                  <RotateCcw className="h-3 w-3 md:h-4 md:w-4" />
                  <span className="hidden md:inline">إعادة تعيين</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Assessment Table */}
        <Card className="bg-white/90 backdrop-blur-sm shadow-xl border-0">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-xs md:text-sm">
                <thead className="bg-gradient-to-r from-slate-700 to-slate-800 text-white">
                  <tr>
                    <th rowSpan={2} className="p-2 md:p-3 text-center border border-slate-600 sticky right-0 bg-slate-700 z-10 min-w-[100px] md:min-w-[150px]">
                      الاسم واللقب
                    </th>
                    
                    {/* Criteria Headers */}
                    <th colSpan={4} className="p-2 text-center border border-slate-600 bg-green-700">
                      المعيار 1: ملاءمة وضعيات الجسم
                    </th>
                    <th colSpan={4} className="p-2 text-center border border-slate-600 bg-blue-700">
                      المعيار 2: التقيد بالتعليمات
                    </th>
                    <th colSpan={4} className="p-2 text-center border border-slate-600 bg-purple-700">
                      المعيار 3: توظيف المفاهيم الأساسية
                    </th>
                    <th colSpan={4} className="p-2 text-center border border-slate-600 bg-orange-700">
                      المعيار 4: استخدام الوسائل
                    </th>
                    <th colSpan={4} className="p-2 text-center border border-slate-600 bg-red-700">
                      المعيار 5: أخلاقيات الممارسة
                    </th>
                    <th rowSpan={2} className="p-3 text-center border border-slate-600 bg-slate-700">
                      الكفاءة الشاملة
                    </th>
                    <th rowSpan={2} className="p-3 text-center border border-slate-600 bg-slate-700">
                      العمليات
                    </th>
                  </tr>
                  <tr>
                    {/* Criteria 1 Indicators */}
                    <th className="p-1 text-xs border border-slate-600 bg-green-600 min-w-[40px]">م1</th>
                    <th className="p-1 text-xs border border-slate-600 bg-green-600 min-w-[40px]">م2</th>
                    <th className="p-1 text-xs border border-slate-600 bg-green-600 min-w-[40px]">م3</th>
                    <th className="p-1 text-xs border border-slate-600 bg-green-700 min-w-[50px]">التقدير</th>
                    
                    {/* Criteria 2 Indicators */}
                    <th className="p-1 text-xs border border-slate-600 bg-blue-600 min-w-[40px]">م1</th>
                    <th className="p-1 text-xs border border-slate-600 bg-blue-600 min-w-[40px]">م2</th>
                    <th className="p-1 text-xs border border-slate-600 bg-blue-600 min-w-[40px]">م3</th>
                    <th className="p-1 text-xs border border-slate-600 bg-blue-700 min-w-[50px]">التقدير</th>
                    
                    {/* Criteria 3 Indicators */}
                    <th className="p-1 text-xs border border-slate-600 bg-purple-600 min-w-[40px]">م1</th>
                    <th className="p-1 text-xs border border-slate-600 bg-purple-600 min-w-[40px]">م2</th>
                    <th className="p-1 text-xs border border-slate-600 bg-purple-600 min-w-[40px]">م3</th>
                    <th className="p-1 text-xs border border-slate-600 bg-purple-700 min-w-[50px]">التقدير</th>
                    
                    {/* Criteria 4 Indicators */}
                    <th className="p-1 text-xs border border-slate-600 bg-orange-600 min-w-[40px]">م1</th>
                    <th className="p-1 text-xs border border-slate-600 bg-orange-600 min-w-[40px]">م2</th>
                    <th className="p-1 text-xs border border-slate-600 bg-orange-600 min-w-[40px]">م3</th>
                    <th className="p-1 text-xs border border-slate-600 bg-orange-700 min-w-[50px]">التقدير</th>
                    
                    {/* Criteria 5 Indicators */}
                    <th className="p-1 text-xs border border-slate-600 bg-red-600 min-w-[40px]">م1</th>
                    <th className="p-1 text-xs border border-slate-600 bg-red-600 min-w-[40px]">م2</th>
                    <th className="p-1 text-xs border border-slate-600 bg-red-600 min-w-[40px]">م3</th>
                    <th className="p-1 text-xs border border-slate-600 bg-red-700 min-w-[50px]">التقدير</th>
                  </tr>
                </thead>
                
                <tbody>
                  {students.map((student, index) => (
                    <tr key={student.id} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                      <td className="p-2 border border-gray-300 font-medium sticky left-0 bg-inherit z-10">
                        {student.name}
                      </td>
                      
                      {/* Criteria 1 */}
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c1_indicator1}
                          onChange={(e) => updateStudent(student.id, 'c1_indicator1', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c1_indicator2}
                          onChange={(e) => updateStudent(student.id, 'c1_indicator2', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c1_indicator3}
                          onChange={(e) => updateStudent(student.id, 'c1_indicator3', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className={`p-1 border border-gray-300 text-center font-bold ${getGradeColor(student.c1_grade)} border-2`}>
                        {student.c1_grade}
                      </td>
                      
                      {/* Criteria 2 */}
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c2_indicator1}
                          onChange={(e) => updateStudent(student.id, 'c2_indicator1', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c2_indicator2}
                          onChange={(e) => updateStudent(student.id, 'c2_indicator2', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c2_indicator3}
                          onChange={(e) => updateStudent(student.id, 'c2_indicator3', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className={`p-1 border border-gray-300 text-center font-bold ${getGradeColor(student.c2_grade)} border-2`}>
                        {student.c2_grade}
                      </td>
                      
                      {/* Criteria 3 */}
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c3_indicator1}
                          onChange={(e) => updateStudent(student.id, 'c3_indicator1', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c3_indicator2}
                          onChange={(e) => updateStudent(student.id, 'c3_indicator2', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c3_indicator3}
                          onChange={(e) => updateStudent(student.id, 'c3_indicator3', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className={`p-1 border border-gray-300 text-center font-bold ${getGradeColor(student.c3_grade)} border-2`}>
                        {student.c3_grade}
                      </td>
                      
                      {/* Criteria 4 */}
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c4_indicator1}
                          onChange={(e) => updateStudent(student.id, 'c4_indicator1', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c4_indicator2}
                          onChange={(e) => updateStudent(student.id, 'c4_indicator2', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c4_indicator3}
                          onChange={(e) => updateStudent(student.id, 'c4_indicator3', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className={`p-1 border border-gray-300 text-center font-bold ${getGradeColor(student.c4_grade)} border-2`}>
                        {student.c4_grade}
                      </td>
                      
                      {/* Criteria 5 */}
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c5_indicator1}
                          onChange={(e) => updateStudent(student.id, 'c5_indicator1', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c5_indicator2}
                          onChange={(e) => updateStudent(student.id, 'c5_indicator2', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className="p-1 border border-gray-300 text-center">
                        <select
                          value={student.c5_indicator3}
                          onChange={(e) => updateStudent(student.id, 'c5_indicator3', parseInt(e.target.value))}
                          className="w-full p-1 text-center border rounded"
                        >
                          <option value={0}>0</option>
                          <option value={1}>1</option>
                        </select>
                      </td>
                      <td className={`p-1 border border-gray-300 text-center font-bold ${getGradeColor(student.c5_grade)} border-2`}>
                        {student.c5_grade}
                      </td>
                      
                      {/* Final Competence */}
                      <td className={`p-2 border border-gray-300 text-center font-bold text-lg ${getGradeColor(student.finalCompetence)} border-2`}>
                        {student.finalCompetence}
                      </td>
                      
                      {/* Actions */}
                      <td className="p-2 border border-gray-300 text-center">
                        <Button
                          onClick={() => deleteStudent(student.id)}
                          variant="destructive"
                          size="sm"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {students.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <FileText className="h-16 w-16 mx-auto mb-4" />
                <p className="text-lg">لا توجد بيانات طلاب</p>
                <p className="text-sm">أضف طلاب جدد لبدء التقييم</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Legend */}
        <Card className="bg-white/80 backdrop-blur-sm shadow-lg border-0">
          <CardContent className="p-4">
            <h3 className="text-lg font-bold mb-3">دليل التقدير:</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-green-200 border border-green-300 rounded"></div>
                <span>أ - تحكم أقصى (3/3)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-blue-200 border border-blue-300 rounded"></div>
                <span>ب - تحكم مقبول (2/3)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-yellow-200 border border-yellow-300 rounded"></div>
                <span>ج - تحكم جزئي (1/3)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-red-200 border border-red-300 rounded"></div>
                <span>د - تحكم أدنى (0/3)</span>
              </div>
            </div>
            
            <Separator className="my-4" />
            
            <div className="text-xs text-gray-600 space-y-1">
              <p><strong>المعيار 1:</strong> يتوازن ويتنقل - ينسّق الحركة - يتواصل إيجابياً</p>
              <p><strong>المعيار 2:</strong> يجري ويقفز ويرمي - يبدع ويغيّر - يراعي التوجيهات</p>
              <p><strong>المعيار 3:</strong> يدافع ويهاجم - يوزع جهده - يحترم قواعد اللعب</p>
              <p><strong>المعيار 4:</strong> يتحكم في الأداة - يدفع ويمرر ويراوغ - ينقل ويقذف</p>
              <p><strong>المعيار 5:</strong> يحترم الغير - يتسامح ويتضامن - يتحمل المسؤولية</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Grade5Assessment;