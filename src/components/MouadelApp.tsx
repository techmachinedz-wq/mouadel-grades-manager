import React, { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Download, FileText, Plus, RotateCcw, Save, Trash2, User, GraduationCap, MapPin, School, Trophy, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import * as XLSX from 'xlsx';

// Types
interface Student {
  id: string;
  name: string;
  criteria1: number;
  criteria2: number;
  criteria3: number;
  criteria4: number;
  average: number;
  grade: string;
}

interface TeacherInfo {
  name: string;
  state: string;
  school: string;
}

interface ClassData {
  students: Student[];
  teacherInfo: TeacherInfo;
}

// Default classes
const DEFAULT_CLASSES = [
  'سنة أولى أ', 'سنة أولى ب',
  'سنة ثانية أ', 'سنة ثانية ب',
  'سنة ثالثة أ', 'سنة ثالثة ب',
  'سنة رابعة أ', 'سنة رابعة ب',
  'سنة خامسة أ', 'سنة خامسة ب'
];

// Grade calculation and comments
const getGradeComment = (average: number): string => {
  if (average < 5) return 'ضعيف';
  if (average < 6.5) return 'متوسط';
  if (average < 8) return 'مستحسن';
  if (average < 8.5) return 'حسن';
  if (average < 9) return 'جيد';
  return 'ممتاز';
};

const calculateAverage = (c1: number, c2: number, c3: number, c4: number): number => {
  return Number(((c1 + c2 + c3 + c4) * 0.625).toFixed(2));
};

const MouadelApp: React.FC = () => {
  const [currentClass, setCurrentClass] = useState<string>('سنة أولى أ');
  const [availableClasses, setAvailableClasses] = useState<string[]>(DEFAULT_CLASSES);
  const [classData, setClassData] = useState<Record<string, ClassData>>({});
  const [newClassName, setNewClassName] = useState<string>('');
  const { toast } = useToast();

  // Initialize with default students and teacher info
  const initializeClass = useCallback((className: string): ClassData => {
    const students: Student[] = Array.from({ length: 30 }, (_, i) => ({
      id: `student-${i + 1}`,
      name: `تلميذ ${i + 1}`,
      criteria1: 0,
      criteria2: 0,
      criteria3: 0,
      criteria4: 0,
      average: 0,
      grade: 'ضعيف'
    }));

    return {
      students,
      teacherInfo: {
        name: 'الأستاذ:توهامي هارون الرشيد',
        state: '',
        school: ''
      }
    };
  }, []);

  // Load data from localStorage
  useEffect(() => {
    const savedClasses = localStorage.getItem('mouadel-classes');
    const savedData = localStorage.getItem('mouadel-data');
    
    if (savedClasses) {
      setAvailableClasses(JSON.parse(savedClasses));
    }
    
    if (savedData) {
      setClassData(JSON.parse(savedData));
    } else {
      // Initialize with default data
      const initialData: Record<string, ClassData> = {};
      DEFAULT_CLASSES.forEach(className => {
        initialData[className] = initializeClass(className);
      });
      setClassData(initialData);
    }
  }, [initializeClass]);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('mouadel-classes', JSON.stringify(availableClasses));
    localStorage.setItem('mouadel-data', JSON.stringify(classData));
  }, [availableClasses, classData]);

  // Get current class data
  const getCurrentClassData = (): ClassData => {
    return classData[currentClass] || initializeClass(currentClass);
  };

  // Handle auto-navigation between criteria fields
  const handleCriteriaInput = (studentId: string, criteriaNumber: number, value: string, inputRef?: React.RefObject<HTMLInputElement>) => {
    const numValue = parseInt(value) || 0;
    
    // Only allow values 1-4
    if (numValue >= 1 && numValue <= 4) {
      updateStudent(studentId, `criteria${criteriaNumber}` as keyof Student, numValue);
      
      // Auto-navigate to next field
      setTimeout(() => {
        const nextCriteria = criteriaNumber + 1;
        if (nextCriteria <= 4) {
          const nextInput = document.querySelector(`input[data-student="${studentId}"][data-criteria="${nextCriteria}"]`) as HTMLInputElement;
          if (nextInput) {
            nextInput.focus();
            nextInput.select();
          }
        }
      }, 100);
    } else if (value === '' || value === '0') {
      updateStudent(studentId, `criteria${criteriaNumber}` as keyof Student, 0);
    }
  };
  const updateStudent = (studentId: string, field: keyof Student, value: string | number) => {
    setClassData(prev => {
      const current = getCurrentClassData();
      const updatedStudents = current.students.map(student => {
        if (student.id === studentId) {
          const updated = { ...student, [field]: value };
          
          // Recalculate average and grade if criteria changed
          if (field.startsWith('criteria') || field === 'criteria1' || field === 'criteria2' || field === 'criteria3' || field === 'criteria4') {
            const avg = calculateAverage(
              field === 'criteria1' ? Number(value) : updated.criteria1,
              field === 'criteria2' ? Number(value) : updated.criteria2,
              field === 'criteria3' ? Number(value) : updated.criteria3,
              field === 'criteria4' ? Number(value) : updated.criteria4
            );
            updated.average = avg;
            updated.grade = getGradeComment(avg);
          }
          
          return updated;
        }
        return student;
      });
      
      return {
        ...prev,
        [currentClass]: {
          ...current,
          students: updatedStudents
        }
      };
    });
  };

  // Update teacher info
  const updateTeacherInfo = (field: keyof TeacherInfo, value: string) => {
    setClassData(prev => {
      const current = getCurrentClassData();
      return {
        ...prev,
        [currentClass]: {
          ...current,
          teacherInfo: {
            ...current.teacherInfo,
            [field]: value
          }
        }
      };
    });
  };

  // Add new student
  const addStudent = () => {
    const current = getCurrentClassData();
    const newId = `student-${current.students.length + 1}`;
    const newStudent: Student = {
      id: newId,
      name: `تلميذ ${current.students.length + 1}`,
      criteria1: 0,
      criteria2: 0,
      criteria3: 0,
      criteria4: 0,
      average: 0,
      grade: 'ضعيف'
    };

    setClassData(prev => ({
      ...prev,
      [currentClass]: {
        ...current,
        students: [...current.students, newStudent]
      }
    }));

    toast({
      title: "تم إضافة تلميذ جديد",
      description: "تم إضافة تلميذ جديد بنجاح",
    });
  };

  // Clear all grades (keep names)
  const clearGrades = () => {
    const current = getCurrentClassData();
    const clearedStudents = current.students.map(student => ({
      ...student,
      criteria1: 0,
      criteria2: 0,
      criteria3: 0,
      criteria4: 0,
      average: 0,
      grade: 'ضعيف'
    }));

    setClassData(prev => ({
      ...prev,
      [currentClass]: {
        ...current,
        students: clearedStudents
      }
    }));

    toast({
      title: "تم مسح الدرجات",
      description: "تم مسح جميع الدرجات مع الاحتفاظ بالأسماء",
    });
  };

  // Clear all class data
  const clearClass = () => {
    setClassData(prev => ({
      ...prev,
      [currentClass]: initializeClass(currentClass)
    }));

    toast({
      title: "تم مسح بيانات القسم",
      description: "تم مسح جميع بيانات القسم بالكامل",
    });
  };

  // Export to Excel
  const exportToExcel = () => {
    const current = getCurrentClassData();
    const data = current.students.map((student, index) => ({
      'الرقم': index + 1,
      'الاسم': student.name,
      'المعيار 1': student.criteria1,
      'المعيار 2': student.criteria2,
      'المعيار 3': student.criteria3,
      'المعيار 4': student.criteria4,
      'المعدل': student.average,
      'الملاحظة': student.grade
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, currentClass);
    
    const fileName = `نتائج_${currentClass.replace(/\s+/g, '_')}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    toast({
      title: "تم تصدير البيانات",
      description: `تم تصدير بيانات ${currentClass} إلى ملف Excel`,
    });
  };

  // Print function
  const printResults = () => {
    const current = getCurrentClassData();
    const printWindow = window.open('', '_blank');
    
    if (printWindow) {
      const content = `
        <html dir="rtl">
        <head>
          <title>نتائج ${currentClass}</title>
          <meta charset="UTF-8">
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; direction: rtl; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: center; }
            th { background-color: #f2f2f2; }
            .header { text-align: center; margin-bottom: 20px; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>نتائج ${currentClass}</h1>
            <p>الأستاذ: ${current.teacherInfo.name}</p>
            <p>المدرسة: ${current.teacherInfo.school}</p>
            <p>الولاية: ${current.teacherInfo.state}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>الرقم</th>
                <th>الاسم</th>
                <th>المعيار 1</th>
                <th>المعيار 2</th>
                <th>المعيار 3</th>
                <th>المعيار 4</th>
                <th>المعدل</th>
                <th>الملاحظة</th>
              </tr>
            </thead>
            <tbody>
              ${current.students.map((student, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${student.name}</td>
                  <td>${student.criteria1}</td>
                  <td>${student.criteria2}</td>
                  <td>${student.criteria3}</td>
                  <td>${student.criteria4}</td>
                  <td>${student.average}</td>
                  <td>${student.grade}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
        </html>
      `;
      
      printWindow.document.write(content);
      printWindow.document.close();
      printWindow.print();
    }
  };

  // Add new class
  const addNewClass = () => {
    if (newClassName.trim() && !availableClasses.includes(newClassName.trim())) {
      const className = newClassName.trim();
      setAvailableClasses(prev => [...prev, className]);
      setClassData(prev => ({
        ...prev,
        [className]: initializeClass(className)
      }));
      setNewClassName('');
      
      toast({
        title: "تم إضافة قسم جديد",
        description: `تم إضافة القسم ${className} بنجاح`,
      });
    }
  };

  const current = getCurrentClassData();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted supports-[orientation:landscape]:landscape:screen-[orientation:landscape]" dir="rtl">
      {/* Header */}
      <div className="bg-card shadow-medium border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <Link to="/">
                <Button variant="ghost" size="sm" className="text-primary hover:bg-primary/10">
                  <ArrowLeft className="h-4 w-4 ml-2" />
                  العودة للرئيسية
                </Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold gradient-hero bg-clip-text text-transparent">
                  Mouadel
                </h1>
                <p className="text-muted-foreground">تطبيق حساب معدلات التلاميذ لأساتذة التربية البدنية و الرياضية في الطور الإبتدائي</p>
              </div>
            </div>
            
            {/* Teacher Info */}
            <div className="flex flex-col lg:flex-row items-center gap-4">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                <Input
                  placeholder="اسم الأستاذ"
                  value={current.teacherInfo.name}
                  onChange={(e) => updateTeacherInfo('name', e.target.value)}
                  className="w-40"
                />
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-primary" />
                <Input
                  placeholder="الولاية"
                  value={current.teacherInfo.state}
                  onChange={(e) => updateTeacherInfo('state', e.target.value)}
                  className="w-32"
                />
              </div>
              <div className="flex items-center gap-2">
                <School className="h-4 w-4 text-primary" />
                <Input
                  placeholder="اسم المدرسة"
                  value={current.teacherInfo.school}
                  onChange={(e) => updateTeacherInfo('school', e.target.value)}
                  className="w-40"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Class Selection and Controls */}
        <Card className="mb-6 shadow-medium">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" />
              إدارة الأقسام والعمليات
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              <div className="flex items-center gap-2">
                <Label htmlFor="class-select">القسم الحالي:</Label>
                <Select value={currentClass} onValueChange={setCurrentClass}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableClasses.map(className => (
                      <SelectItem key={className} value={className}>
                        {className}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-2">
                <Input
                  placeholder="اسم القسم الجديد"
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  className="w-40"
                />
                <Button variant="educational" size="sm" onClick={addNewClass}>
                  <Plus className="h-4 w-4" />
                  إضافة قسم
                </Button>
              </div>
            </div>

            <Separator />

            <div className="flex flex-wrap gap-2">
              <Button variant="success" onClick={addStudent}>
                <Plus className="h-4 w-4" />
                إضافة تلميذ
              </Button>
              <Button variant="warning" onClick={clearGrades}>
                <RotateCcw className="h-4 w-4" />
                مسح الدرجات
              </Button>
              <Button variant="destructive" onClick={clearClass}>
                <Trash2 className="h-4 w-4" />
                مسح القسم
              </Button>
              <Button variant="educational" onClick={exportToExcel}>
                <Download className="h-4 w-4" />
                تصدير Excel
              </Button>
              <Button variant="outline" onClick={printResults}>
                <FileText className="h-4 w-4" />
                طباعة
              </Button>
              <Link to="/wheel">
                <Button variant="success">
                  <Trophy className="h-4 w-4" />
                  عجلة اختيار التلاميذ
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Students Table */}
        <Card className="shadow-medium">
          <CardHeader>
            <CardTitle>قائمة التلاميذ - {currentClass}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                 <thead>
                  <tr className="border-b-2 border-primary">
                    <th className="p-1 md:p-3 text-center font-semibold text-xs md:text-sm">الرقم</th>
                    <th className="p-1 md:p-3 text-center font-semibold text-sm md:text-base w-1/3 md:w-auto">الاسم</th>
                    <th className="p-1 md:p-3 text-center font-semibold text-xs md:text-sm w-12 md:w-auto">المعيار 1</th>
                    <th className="p-1 md:p-3 text-center font-semibold text-xs md:text-sm w-12 md:w-auto">المعيار 2</th>
                    <th className="p-1 md:p-3 text-center font-semibold text-xs md:text-sm w-12 md:w-auto">المعيار 3</th>
                    <th className="p-1 md:p-3 text-center font-semibold text-xs md:text-sm w-12 md:w-auto">المعيار 4</th>
                    <th className="p-1 md:p-3 text-center font-semibold text-xs md:text-sm">المعدل</th>
                    <th className="p-1 md:p-3 text-center font-semibold text-xs md:text-sm">الملاحظة</th>
                  </tr>
                </thead>
                <tbody>
                  {current.students.map((student, index) => (
                    <tr key={student.id} className="border-b hover:bg-muted/50 transition-colors">
                      <td className="p-1 md:p-2 text-center font-medium text-xs md:text-sm">{index + 1}</td>
                      <td className="p-1 md:p-2">
                        <Input
                          value={student.name}
                          onChange={(e) => updateStudent(student.id, 'name', e.target.value)}
                          className="text-center font-medium text-sm md:text-base h-8 md:h-10"
                        />
                      </td>
                      <td className="p-1 md:p-2">
                        <Input
                          type="number"
                          min="1"
                          max="4"
                          value={student.criteria1 || ''}
                          onChange={(e) => handleCriteriaInput(student.id, 1, e.target.value)}
                          className="text-center w-10 md:w-full h-8 md:h-10 text-xs md:text-sm"
                          data-student={student.id}
                          data-criteria="1"
                          placeholder="1-4"
                        />
                      </td>
                      <td className="p-1 md:p-2">
                        <Input
                          type="number"
                          min="1"
                          max="4"
                          value={student.criteria2 || ''}
                          onChange={(e) => handleCriteriaInput(student.id, 2, e.target.value)}
                          className="text-center w-10 md:w-full h-8 md:h-10 text-xs md:text-sm"
                          data-student={student.id}
                          data-criteria="2"
                          placeholder="1-4"
                        />
                      </td>
                      <td className="p-1 md:p-2">
                        <Input
                          type="number"
                          min="1"
                          max="4"
                          value={student.criteria3 || ''}
                          onChange={(e) => handleCriteriaInput(student.id, 3, e.target.value)}
                          className="text-center w-10 md:w-full h-8 md:h-10 text-xs md:text-sm"
                          data-student={student.id}
                          data-criteria="3"
                          placeholder="1-4"
                        />
                      </td>
                      <td className="p-1 md:p-2">
                        <Input
                          type="number"
                          min="1"
                          max="4"
                          value={student.criteria4 || ''}
                          onChange={(e) => handleCriteriaInput(student.id, 4, e.target.value)}
                          className="text-center w-10 md:w-full h-8 md:h-10 text-xs md:text-sm"
                          data-student={student.id}
                          data-criteria="4"
                          placeholder="1-4"
                        />
                      </td>
                      <td className="p-1 md:p-2 text-center font-bold text-primary text-xs md:text-sm">
                        {student.average}
                      </td>
                      <td className="p-1 md:p-2 text-center">
                        <span className={`px-1 md:px-2 py-1 rounded-full text-xs font-semibold ${
                          student.grade === 'ممتاز' ? 'bg-success text-success-foreground' :
                          student.grade === 'جيد' ? 'bg-primary text-primary-foreground' :
                          student.grade === 'حسن' ? 'bg-secondary text-secondary-foreground' :
                          student.grade === 'مستحسن' ? 'bg-warning text-warning-foreground' :
                          student.grade === 'متوسط' ? 'bg-muted text-muted-foreground' :
                          'bg-destructive text-destructive-foreground'
                        }`}>
                          {student.grade}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>© 2025 Mouadel – الأستاذ:توهامي هارون الرشيد</p>
        </div>
      </div>
    </div>
  );
};

export default MouadelApp;
