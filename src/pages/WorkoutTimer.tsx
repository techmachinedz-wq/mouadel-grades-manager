import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Save, 
  Edit2, 
  Trash2, 
  Plus, 
  Minus,
  ArrowLeft
} from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";

interface Preset {
  id: string;
  name: string;
  sets: number;
  workTime: number;
  restTime: number;
}

const WorkoutTimer = () => {
  const [sets, setSets] = useState(3);
  const [workTime, setWorkTime] = useState(35);
  const [restTime, setRestTime] = useState(25);
  const [currentSet, setCurrentSet] = useState(1);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isWorkPhase, setIsWorkPhase] = useState(true);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [presetName, setPresetName] = useState("");
  const [editingPreset, setEditingPreset] = useState<string | null>(null);
  
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const savedPresets = localStorage.getItem('workout-presets');
    if (savedPresets) {
      setPresets(JSON.parse(savedPresets));
    }
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      // Phase completed
      playBeep();
      if (isWorkPhase) {
        // Switch to rest
        setIsWorkPhase(false);
        setTimeLeft(restTime);
        toast("وقت الراحة!");
      } else {
        // Switch to next set or finish
        if (currentSet < sets) {
          setCurrentSet(set => set + 1);
          setIsWorkPhase(true);
          setTimeLeft(workTime);
          toast(`المجموعة ${currentSet + 1}`);
        } else {
          // Workout completed
          setIsActive(false);
          toast("تم إنهاء التمرين! 🎉");
        }
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft, isWorkPhase, currentSet, sets, workTime, restTime]);

  const playBeep = () => {
    // Create beep sound programmatically
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  const startTimer = () => {
    if (!isActive && currentSet === 1 && isWorkPhase) {
      setTimeLeft(workTime);
    }
    setIsActive(true);
  };

  const pauseTimer = () => {
    setIsActive(false);
  };

  const resetTimer = () => {
    setIsActive(false);
    setCurrentSet(1);
    setIsWorkPhase(true);
    setTimeLeft(workTime);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const savePreset = () => {
    if (!presetName.trim()) {
      toast("أدخل اسم الإعداد");
      return;
    }

    const newPreset: Preset = {
      id: editingPreset || Date.now().toString(),
      name: presetName,
      sets,
      workTime,
      restTime
    };

    let updatedPresets;
    if (editingPreset) {
      updatedPresets = presets.map(p => p.id === editingPreset ? newPreset : p);
      toast("تم تحديث الإعداد");
    } else {
      updatedPresets = [...presets, newPreset];
      toast("تم حفظ الإعداد");
    }

    setPresets(updatedPresets);
    localStorage.setItem('workout-presets', JSON.stringify(updatedPresets));
    setPresetName("");
    setEditingPreset(null);
  };

  const loadPreset = (preset: Preset) => {
    setSets(preset.sets);
    setWorkTime(preset.workTime);
    setRestTime(preset.restTime);
    resetTimer();
    toast(`تم تحميل إعداد: ${preset.name}`);
  };

  const editPreset = (preset: Preset) => {
    setPresetName(preset.name);
    setSets(preset.sets);
    setWorkTime(preset.workTime);
    setRestTime(preset.restTime);
    setEditingPreset(preset.id);
  };

  const deletePreset = (id: string) => {
    const updatedPresets = presets.filter(p => p.id !== id);
    setPresets(updatedPresets);
    localStorage.setItem('workout-presets', JSON.stringify(updatedPresets));
    toast("تم حذف الإعداد");
  };

  const currentPhaseColor = isWorkPhase ? "text-green-600" : "text-red-600";
  const currentPhaseBg = isWorkPhase ? "bg-green-50" : "bg-red-50";
  const currentPhaseBorder = isWorkPhase ? "border-green-200" : "border-red-200";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
          <CardHeader className="text-center bg-gradient-to-r from-orange-600 to-red-600 text-white rounded-t-lg">
            <div className="flex items-center justify-between">
              <Link to="/">
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/20">
                  <ArrowLeft className="h-4 w-4 ml-2" />
                  العودة للرئيسية
                </Button>
              </Link>
              <CardTitle className="text-2xl md:text-3xl font-bold">
                مؤقّت التمارين
              </CardTitle>
              <div className="w-24" /> {/* Spacer */}
            </div>
            <p className="text-orange-100 mt-2">إدارة ذكية لأوقات التمرين والراحة</p>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Timer Display */}
          <Card className={`${currentPhaseBg} ${currentPhaseBorder} border-2`}>
            <CardHeader className="text-center">
              <CardTitle className={`text-3xl ${currentPhaseColor}`}>
                {isWorkPhase ? "وقت العمل" : "وقت الراحة"}
              </CardTitle>
              <p className="text-lg text-gray-600">
                المجموعة {currentSet} من {sets}
              </p>
            </CardHeader>
            <CardContent className="text-center space-y-6">
              <div className={`text-8xl font-mono font-bold ${currentPhaseColor}`}>
                {formatTime(timeLeft || (isWorkPhase ? workTime : restTime))}
              </div>
              
              <div className="flex justify-center gap-4">
                {!isActive ? (
                  <Button 
                    onClick={startTimer}
                    className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 text-lg"
                  >
                    <Play className="h-6 w-6 ml-2" />
                    ابدأ
                  </Button>
                ) : (
                  <Button 
                    onClick={pauseTimer}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-8 py-3 text-lg"
                  >
                    <Pause className="h-6 w-6 ml-2" />
                    إيقاف مؤقت
                  </Button>
                )}
                
                <Button 
                  onClick={resetTimer}
                  variant="outline"
                  className="px-8 py-3 text-lg"
                >
                  <RotateCcw className="h-6 w-6 ml-2" />
                  إعادة
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Settings */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">إعدادات التمرين</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Sets */}
              <div>
                <Label className="text-base font-semibold">عدد المجموعات</Label>
                <div className="flex items-center gap-4 mt-2">
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => setSets(Math.max(1, sets - 1))}
                    disabled={isActive}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="text-2xl font-bold w-12 text-center">{sets}</span>
                  <Button 
                    variant="outline" 
                    size="icon"
                    onClick={() => setSets(sets + 1)}
                    disabled={isActive}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Work Time */}
              <div>
                <Label htmlFor="workTime" className="text-base font-semibold">
                  وقت العمل (ثانية)
                </Label>
                <Input
                  id="workTime"
                  type="number"
                  value={workTime}
                  onChange={(e) => setWorkTime(Math.max(1, parseInt(e.target.value) || 1))}
                  className="mt-2 text-lg text-center"
                  disabled={isActive}
                />
              </div>

              {/* Rest Time */}
              <div>
                <Label htmlFor="restTime" className="text-base font-semibold">
                  وقت الراحة (ثانية)
                </Label>
                <Input
                  id="restTime"
                  type="number"
                  value={restTime}
                  onChange={(e) => setRestTime(Math.max(1, parseInt(e.target.value) || 1))}
                  className="mt-2 text-lg text-center"
                  disabled={isActive}
                />
              </div>

              {/* Save Preset */}
              <div>
                <Label htmlFor="presetName" className="text-base font-semibold">
                  اسم الإعداد
                </Label>
                <div className="flex gap-2 mt-2">
                  <Input
                    id="presetName"
                    value={presetName}
                    onChange={(e) => setPresetName(e.target.value)}
                    placeholder="أدخل اسم الإعداد"
                    className="flex-1"
                  />
                  <Button onClick={savePreset} className="bg-blue-600 hover:bg-blue-700">
                    <Save className="h-4 w-4 ml-2" />
                    {editingPreset ? "تحديث" : "حفظ"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Saved Presets */}
        {presets.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">الإعدادات المحفوظة</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {presets.map((preset) => (
                  <Card key={preset.id} className="border border-gray-200">
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg mb-2">{preset.name}</h3>
                      <div className="text-sm text-gray-600 space-y-1 mb-4">
                        <p>المجموعات: {preset.sets}</p>
                        <p>العمل: {formatTime(preset.workTime)}</p>
                        <p>الراحة: {formatTime(preset.restTime)}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          onClick={() => loadPreset(preset)}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                          disabled={isActive}
                        >
                          <Play className="h-4 w-4 ml-2" />
                          ابدأ
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => editPreset(preset)}
                          disabled={isActive}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => deletePreset(preset.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default WorkoutTimer;