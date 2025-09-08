import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, RotateCcw, Play, Trophy, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Student {
  id: string;
  name: string;
}

interface ClassData {
  students: Student[];
}

const SpinWheel: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [currentClass, setCurrentClass] = useState<string>('سنة أولى أ');
  const [availableClasses, setAvailableClasses] = useState<string[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [usedStudents, setUsedStudents] = useState<string[]>([]);
  const [isSpinning, setIsSpinning] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [rotation, setRotation] = useState(0);
  const { toast } = useToast();

  const animationRef = useRef<number>();

  // Load class data from localStorage
  useEffect(() => {
    const savedClasses = localStorage.getItem('mouadel-classes');
    const savedData = localStorage.getItem('mouadel-data');
    
    if (savedClasses) {
      setAvailableClasses(JSON.parse(savedClasses));
    }
    
    if (savedData) {
      const classData = JSON.parse(savedData);
      loadStudentsFromClass(currentClass, classData);
    }
  }, [currentClass]);

  // Load used students from localStorage
  useEffect(() => {
    const savedUsedStudents = localStorage.getItem(`used-students-${currentClass}`);
    if (savedUsedStudents) {
      setUsedStudents(JSON.parse(savedUsedStudents));
    } else {
      setUsedStudents([]);
    }
  }, [currentClass]);

  // Save used students to localStorage
  useEffect(() => {
    localStorage.setItem(`used-students-${currentClass}`, JSON.stringify(usedStudents));
  }, [usedStudents, currentClass]);

  const loadStudentsFromClass = (className: string, classData: Record<string, ClassData>) => {
    if (classData[className]) {
      const validStudents = classData[className].students
        .filter(student => student.name.trim() && student.name !== 'تلميذ 1' && !student.name.match(/^تلميذ \d+$/))
        .map(student => ({
          id: student.id,
          name: student.name
        }));
      setStudents(validStudents);
    } else {
      setStudents([]);
    }
  };

  // Get available students (not used yet)
  const getAvailableStudents = (): Student[] => {
    return students.filter(student => !usedStudents.includes(student.id));
  };

  // Draw the wheel
  const drawWheel = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = Math.min(centerX, centerY) - 10;

    const availableStudents = getAvailableStudents();
    if (availableStudents.length === 0) return;

    const anglePerSegment = (2 * Math.PI) / availableStudents.length;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Save context and apply rotation
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((rotation * Math.PI) / 180);

    // Draw segments
    availableStudents.forEach((student, index) => {
      const startAngle = index * anglePerSegment;
      const endAngle = (index + 1) * anglePerSegment;

      // Choose color
      const colors = [
        '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
        '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
        '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA'
      ];
      const color = colors[index % colors.length];

      // Draw segment
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, radius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Draw text
      ctx.save();
      ctx.rotate(startAngle + anglePerSegment / 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      
      // Adjust text position based on name length
      const textRadius = radius * 0.7;
      ctx.fillText(student.name, textRadius * 0.3, 0);
      ctx.restore();
    });

    ctx.restore();

    // Draw center circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, 30, 0, 2 * Math.PI);
    ctx.fillStyle = '#2D3748';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Draw pointer
    ctx.beginPath();
    ctx.moveTo(centerX + radius - 20, centerY);
    ctx.lineTo(centerX + radius + 10, centerY - 15);
    ctx.lineTo(centerX + radius + 10, centerY + 15);
    ctx.closePath();
    ctx.fillStyle = '#E53E3E';
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2;
    ctx.stroke();
  };

  // Spin the wheel
  const spinWheel = () => {
    const availableStudents = getAvailableStudents();
    if (availableStudents.length === 0) {
      toast({
        title: "لا يوجد تلاميذ متاحين",
        description: "جميع التلاميذ تم اختيارهم مسبقاً",
        variant: "destructive"
      });
      return;
    }

    setIsSpinning(true);
    setSelectedStudent('');

    // Random spin duration and final position
    const spinDuration = 3000 + Math.random() * 2000; // 3-5 seconds
    const finalRotation = rotation + 1800 + Math.random() * 360; // At least 5 full rotations
    
    const startTime = Date.now();
    const startRotation = rotation;

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / spinDuration, 1);
      
      // Easing function for smooth stop
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentRotation = startRotation + (finalRotation - startRotation) * easeOut;
      
      setRotation(currentRotation);

      if (progress < 1) {
        animationRef.current = requestAnimationFrame(animate);
      } else {
        // Determine selected student
        const normalizedRotation = ((360 - (currentRotation % 360)) + 360) % 360;
        const anglePerSegment = 360 / availableStudents.length;
        const selectedIndex = Math.floor(normalizedRotation / anglePerSegment);
        const selected = availableStudents[selectedIndex];
        
        if (selected) {
          setSelectedStudent(selected.name);
          setUsedStudents(prev => [...prev, selected.id]);
          
          toast({
            title: "تم اختيار التلميذ! 🎉",
            description: `${selected.name} سيقوم بالتحية الرياضية`,
          });
        }
        
        setIsSpinning(false);
      }
    };

    animationRef.current = requestAnimationFrame(animate);
  };

  // Reset used students
  const resetUsedStudents = () => {
    setUsedStudents([]);
    setSelectedStudent('');
    toast({
      title: "تم إعادة التصفير",
      description: "يمكن الآن اختيار جميع التلاميذ مرة أخرى",
    });
  };

  // Update canvas when data changes
  useEffect(() => {
    drawWheel();
  }, [students, usedStudents, rotation]);

  const availableStudents = getAvailableStudents();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted" dir="rtl">
      {/* Header */}
      <div className="bg-card shadow-medium border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="gradient-hero p-3 rounded-full">
                <Trophy className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold gradient-hero bg-clip-text text-transparent">
                  عجلة اختيار التلاميذ
                </h1>
                <p className="text-muted-foreground">اختيار عشوائي للتلميذ الذي سيقوم بالتحية الرياضية</p>
              </div>
            </div>
            
            <Link to="/">
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4" />
                العودة للصفحة الرئيسية
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Controls */}
        <Card className="mb-6 shadow-medium">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" />
              إعدادات العجلة
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              <div className="flex items-center gap-2">
                <label htmlFor="class-select" className="text-sm font-medium">القسم:</label>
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

              <div className="text-sm text-muted-foreground">
                التلاميذ المتاحين: {availableStudents.length} / {students.length}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button 
                variant="educational" 
                onClick={spinWheel} 
                disabled={isSpinning || availableStudents.length === 0}
                size="lg"
              >
                <Play className="h-4 w-4" />
                {isSpinning ? 'جاري الدوران...' : 'ابدأ الدوران'}
              </Button>
              
              <Button variant="warning" onClick={resetUsedStudents}>
                <RotateCcw className="h-4 w-4" />
                إعادة تصفير
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Wheel */}
        <div className="flex flex-col items-center gap-6">
          <Card className="shadow-medium">
            <CardContent className="p-6">
              {availableStudents.length > 0 ? (
                <canvas
                  ref={canvasRef}
                  width={400}
                  height={400}
                  className="border border-border rounded-lg"
                />
              ) : (
                <div className="w-96 h-96 flex items-center justify-center border border-border rounded-lg bg-muted">
                  <div className="text-center">
                    <Trophy className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                    <p className="text-lg font-medium text-muted-foreground">
                      {students.length === 0 
                        ? 'لا يوجد تلاميذ في هذا القسم'
                        : 'تم اختيار جميع التلاميذ!'
                      }
                    </p>
                    {students.length > 0 && (
                      <p className="text-sm text-muted-foreground mt-2">
                        اضغط على "إعادة تصفير" لبدء دورة جديدة
                      </p>
                    )}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Selected Student Display */}
          {selectedStudent && (
            <Card className="shadow-medium animate-scale-in">
              <CardContent className="p-6 text-center">
                <div className="gradient-hero p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
                  <Trophy className="h-10 w-10 text-white" />
                </div>
                <h2 className="text-2xl font-bold mb-2">التلميذ المختار</h2>
                <p className="text-3xl font-bold gradient-hero bg-clip-text text-transparent">
                  {selectedStudent}
                </p>
                <p className="text-muted-foreground mt-2">
                  سيقوم بالتحية الرياضية في هذه الحصة
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default SpinWheel;