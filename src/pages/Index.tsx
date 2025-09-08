import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Trophy, Zap, Timer, Briefcase, LogIn, UserPlus, LogOut, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const Index = () => {
  const { user, signOut, loading } = useAuth();

  const handleSignOut = async () => {
    await signOut();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card className="bg-white/80 backdrop-blur-sm shadow-xl border-0">
          <CardHeader className="text-center bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="text-3xl md:text-3xl lg:text-4xl font-bold text-center">
              <div className="flex items-center justify-center gap-3">
                <GraduationCap className="h-12 w-12 text-blue-200" />
                <div>
                  <div>تطبيق التربية البدنية والرياضية الطور الإبتدائي</div>
                  <div className="text-lg md:text-xl text-blue-200 mt-2 font-normal">Mouadel</div>
                </div>
              </div>
            </CardTitle>
            <p className="text-blue-100 mt-4 text-sm md:text-base">هو تطبيق رقمي مبتكر مخصص لأساتذة التربية البدنية والرياضية في الطور الابتدائي، يهدف إلى تسهيل مهامهم اليومية وتنظيم عملهم بطريقة عصرية وفعالة.</p>
            
            {/* Authentication Status */}
            <div className="flex items-center justify-center mt-4 space-x-2 space-x-reverse">
              {user ? (
                <>
                  <div className="flex items-center space-x-2 space-x-reverse text-blue-100">
                    <User className="h-4 w-4" />
                    <span className="text-sm">مرحباً بك!</span>
                  </div>
                  <Button
                    onClick={handleSignOut}
                    variant="outline"
                    size="sm"
                    className="text-white border-white hover:bg-white hover:text-blue-600"
                    disabled={loading}
                  >
                    <LogOut className="h-4 w-4 ml-1" />
                    تسجيل الخروج
                  </Button>
                </>
              ) : (
                <div className="flex space-x-2 space-x-reverse">
                  <Link to="/login">
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-white border-white hover:bg-white hover:text-blue-600"
                    >
                      <LogIn className="h-4 w-4 ml-1" />
                      تسجيل الدخول
                    </Button>
                  </Link>
                  <Link to="/signup">
                    <Button
                      size="sm"
                      className="bg-white text-blue-600 hover:bg-blue-50"
                    >
                      <UserPlus className="h-4 w-4 ml-1" />
                      إنشاء حساب
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
              {/* Standard Assessment */}
              <Card className="border-2 border-blue-200 hover:border-blue-400 transition-colors">
                <CardHeader className="text-center">
                  <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                    <GraduationCap className="h-8 w-8 text-blue-600" />
                  </div>
                  <CardTitle className="text-lg">التقييم العادي</CardTitle>
                  <p className="text-sm text-gray-600">للسنوات الأولى إلى الرابعة</p>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-sm mb-4">نظام تقييم بالنقاط من 0 إلى 10 مع الملاحظات التلقائية</p>
                  <Link to="/standard-assessment">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      دخول التقييم العادي
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Grade 5 Assessment */}
              <Card className="border-2 border-green-200 hover:border-green-400 transition-colors">
                <CardHeader className="text-center">
                  <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3">
                    <Trophy className="h-8 w-8 text-green-600" />
                  </div>
                  <CardTitle className="text-lg">تقييم المكتسبات</CardTitle>
                  <p className="text-sm text-gray-600">السنة الخامسة ابتدائي</p>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-sm mb-4">تقييم الكفاءة الختامية بنظام المؤشرات والمعايير</p>
                  <Link to="/grade5-assessment">
                    <Button className="w-full bg-green-600 hover:bg-green-700">
                      دخول تقييم المكتسبات
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Spin Wheel */}
              <Card className="border-2 border-purple-200 hover:border-purple-400 transition-colors">
                <CardHeader className="text-center">
                  <div className="mx-auto w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-3">
                    <Zap className="h-8 w-8 text-purple-600" />
                  </div>
                  <CardTitle className="text-lg">عجلة الحظ</CardTitle>
                  <p className="text-sm text-gray-600">اختيار الطلاب عشوائياً</p>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-sm mb-4">اختيار عشوائي للطلاب للمشاركة في الأنشطة</p>
                  <Link to="/wheel">
                    <Button className="w-full bg-purple-600 hover:bg-purple-700">
                      دخول عجلة الحظ
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Workout Timer */}
              <Card className="border-2 border-orange-200 hover:border-orange-400 transition-colors">
                <CardHeader className="text-center">
                  <div className="mx-auto w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mb-3">
                    <Timer className="h-8 w-8 text-orange-600" />
                  </div>
                  <CardTitle className="text-lg">مؤقّت التمارين</CardTitle>
                  <p className="text-sm text-gray-600">إدارة أوقات التمرين</p>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-sm mb-4">مؤقّت ذكي لإدارة تمارين التربية البدنية</p>
                  <Link to="/workout-timer">
                    <Button className="w-full bg-orange-600 hover:bg-orange-700">
                      دخول مؤقّت التمارين
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* PE Toolbox */}
              <Card className="border-2 border-indigo-200 hover:border-indigo-400 transition-colors">
                <CardHeader className="text-center">
                  <div className="mx-auto w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-3">
                    <Briefcase className="h-8 w-8 text-indigo-600" />
                  </div>
                  <CardTitle className="text-lg">حقيبة الأستاذ</CardTitle>
                  <p className="text-sm text-gray-600">المكتبة الرقمية</p>
                </CardHeader>
                <CardContent className="text-center">
                  <p className="text-sm mb-4">مكتبة شاملة لجميع وثائق ومراجع التربية البدنية</p>
                  <Link to="/pe-toolbox">
                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700">
                      دخول حقيبة الأستاذ
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
        
        {/* Auth Section */}
        <div className="text-center py-4">
          <Link to="/login">
            <Button variant="outline" className="mx-2">
              تسجيل الدخول
            </Button>
          </Link>
          <Link to="/signup">
            <Button className="mx-2 bg-green-600 hover:bg-green-700">
              إنشاء حساب
            </Button>
          </Link>
        </div>
        
        {/* Copyright */}
        <div className="text-center py-4">
          <p className="text-sm text-gray-600">© 2025 Mouadel – الأستاذ:توهامي هارون الرشيد</p>
        </div>
      </div>
    </div>
  );
};

export default Index;
